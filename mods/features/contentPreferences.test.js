import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.window = { localStorage: { 'ytaf-configuration': '{}' }, _yttv: {} };
const { configWrite } = await import('../config.js');
const { preferOriginalAudio, isOriginalPlaybackTrack } = await import('./originalMedia.js');
const { filterBlockedChannels } = await import('./channelBlocking.js');
const { brandVideoCards } = await import('./dearrow.js');

test('only changes the default when an original audio track is identified', () => {
    const original = { id: 'es.4', displayName: 'Spanish original', audioIsDefault: false };
    const dub = { id: 'en.4', displayName: 'English', audioIsDefault: true, isAutoDubbed: true };
    const response = { streamingData: { adaptiveFormats: [{ audioTrack: original }, { audioTrack: dub }] } };
    preferOriginalAudio(response);
    assert.equal(dub.audioIsDefault, true);
    configWrite('disableAutomaticDubbing', true);
    preferOriginalAudio(response);
    assert.equal(original.audioIsDefault, true);
    assert.equal(dub.audioIsDefault, false);
    assert.equal(response.streamingData.adaptiveFormats.length, 2);
    const unknown = { id: 'ja.4', audioIsDefault: true };
    preferOriginalAudio({ streamingData: { formats: [{ audioTrack: unknown }] } });
    assert.equal(unknown.audioIsDefault, true);
});

test('identifies the native TV original track without matching localized labels', () => {
    const original = { id: '251;ChEKBWFjb250EghvcmlnaW5hbAoNCgRsYW5nEgVlcy1VUwoHCgJ2YhIBMQ' };
    const dub = { id: '251;ChQKBWFjb250EgtkdWJiZWQtYXV0bwoNCgRsYW5nEgVlbi1VUw' };
    assert.equal(isOriginalPlaybackTrack(original), true);
    assert.equal(isOriginalPlaybackTrack(dub), false);
    assert.equal(isOriginalPlaybackTrack({ id: 'und' }), false);
});

test('retains the standard title unless original is requested, then gives DeArrow priority', async () => {
    const metadata = { videoId: '0123456789A', title: { runs: [{ text: 'Translated' }] }, originalTitle: 'Original' };
    const response = {
        currentVideoEndpoint: { watchEndpoint: { videoId: metadata.videoId } },
        contents: [{ videoMetadataRenderer: metadata }]
    };
    configWrite('enableDeArrow', false);
    await brandVideoCards(response);
    assert.equal(metadata.title.runs[0].text, 'Translated');
    configWrite('disableAutomaticTitleTranslations', true);
    await brandVideoCards(response);
    assert.equal(metadata.title.runs[0].text, 'Original');
    configWrite('enableDeArrow', true);
    globalThis.fetch = async () => ({
        ok: true,
        json: async () => ({ titles: [{ title: 'DeArrow', votes: 1 }] })
    });
    await brandVideoCards(response);
    assert.equal(metadata.title.runs[0].text, 'DeArrow');
});

test('filters known channel IDs in shelves and continuations, retaining unknown owners', () => {
    const id = 'UC' + 'x'.repeat(22);
    const videoId = '0123456789B';
    const makeTile = (id, runs) => ({
        tileRenderer: {
            onSelectCommand: { watchEndpoint: { videoId: id } },
            metadata: { tileMetadataRenderer: { lines: [{ lineRenderer: { items: [{ lineItemRenderer: { text: { runs } } }] } }] } }
        }
    });
    const identified = makeTile(videoId, [{ text: 'Channel', navigationEndpoint: { browseEndpoint: { browseId: id } } }]);
    const cached = makeTile(videoId, []);
    const unknown = makeTile('0123456789C', []);
    configWrite('blockedChannels', []);
    filterBlockedChannels({ responseContext: {}, contents: [identified] });
    configWrite('blockedChannels', [{ id, name: 'Channel' }]);
    const response = {
        responseContext: {},
        contents: { shelfRenderer: { items: [identified, unknown] } },
        onResponseReceivedActions: [{ appendContinuationItemsAction: { continuationItems: [cached, unknown] } }]
    };
    filterBlockedChannels(response);
    assert.deepEqual(response.contents.shelfRenderer.items, [unknown]);
    assert.deepEqual(response.onResponseReceivedActions[0].appendContinuationItemsAction.continuationItems, [unknown]);
    configWrite('blockedChannels', []);
    const reloaded = { responseContext: {}, contents: [identified] };
    filterBlockedChannels(reloaded);
    assert.deepEqual(reloaded.contents, [identified]);
});

test('uses public title metadata when a card has no explicit original and DeArrow has no alternative', async () => {
    const videoId = '0123456789D';
    const metadata = { title: { simpleText: 'Translated' } };
    const response = { contents: [{ tileRenderer: {
        onSelectCommand: { watchEndpoint: { videoId } },
        metadata: { tileMetadataRenderer: metadata }
    } }] };
    configWrite('disableAutomaticTitleTranslations', true);
    configWrite('enableDeArrow', true);
    globalThis.fetch = async (url, options) => {
        if (url.startsWith('https://sponsor.ajay.app/')) return { status: 404 };
        assert.match(url, /^https:\/\/www\.youtube\.com\/oembed\?/);
        assert.equal(options.credentials, 'omit');
        return { ok: true, json: async () => ({ title: 'Creator title' }) };
    };
    await brandVideoCards(response);
    assert.equal(metadata.title.simpleText, 'Creator title');
});

test('uses a matching display name only to look up and confirm the blocked channel ID', async () => {
    const { resolveBlockedChannelCandidates } = await import('./channelBlocking.js');
    const blockedId = 'UC' + 'y'.repeat(22);
    const otherId = 'UC' + 'z'.repeat(22);
    const tile = videoId => ({ tileRenderer: {
        onSelectCommand: { watchEndpoint: { videoId } },
        metadata: { tileMetadataRenderer: { lines: [{ lineRenderer: { items: [
            { lineItemRenderer: { text: { simpleText: 'Shared display name' } } }
        ] } }] } }
    } });
    const blocked = tile('0123456789E');
    const other = tile('0123456789F');
    const response = { responseContext: {}, contents: [blocked, other] };
    configWrite('blockedChannels', [{ id: blockedId, name: 'Shared display name' }]);
    await resolveBlockedChannelCandidates(response, endpoint => ({
        id: endpoint.videoId.endsWith('E') ? blockedId : otherId
    }));
    assert.deepEqual(response.contents, [other]);
    configWrite('blockedChannels', []);
});

test('resolves channel ownership starting with the first rendered card', async () => {
    const { resolveBlockedChannelCandidates } = await import('./channelBlocking.js');
    const blockedId = 'UC' + 'q'.repeat(22);
    const contents = Array.from({ length: 16 }, (_, index) => ({
        tileRenderer: {
            onSelectCommand: { watchEndpoint: { videoId: String(index).padStart(11, '0') } },
            metadata: { tileMetadataRenderer: { lines: [{ lineRenderer: { items: [
                { lineItemRenderer: { text: { simpleText: 'Channel with omitted owner IDs' } } }
            ] } }] } }
        }
    }));
    const response = { responseContext: {}, contents };
    const queries = [];
    configWrite('blockedChannels', [{ id: blockedId, name: 'Channel with omitted owner IDs' }]);
    await resolveBlockedChannelCandidates(response, ({ videoId }) => {
        queries.push(Number(videoId));
        return { id: blockedId };
    });
    assert.deepEqual(queries, Array.from({ length: 12 }, (_, index) => index));
    assert.equal(response.contents[0].tileRenderer.onSelectCommand.watchEndpoint.videoId, '00000000012');
    configWrite('blockedChannels', []);
});
