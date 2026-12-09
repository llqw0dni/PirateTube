import assert from 'node:assert/strict';
import test from 'node:test';
import { storedGuideId, watchLaterBrowseRequest, watchLaterPlaylistId, watchLaterSidebarId } from './watchLaterRoute.js';

test('Watch Later feed requests use the account playlist and preserve request metadata', () => {
    const identity = { account: 'fixture' };
    const request = {
        path: '/youtubei/v1/browse',
        identity,
        isPrefetch: true,
        payload: { browseId: watchLaterSidebarId, context: {}, params: 'fixture' },
    };
    const network = watchLaterBrowseRequest(request);
    assert.equal(network.identity, identity);
    assert.deepEqual(network, { ...request, payload: { ...request.payload, browseId: watchLaterPlaylistId } });
    assert.equal(request.payload.browseId, watchLaterSidebarId);
    assert.equal(storedGuideId(watchLaterSidebarId), watchLaterPlaylistId);
    const home = { ...request, payload: { browseId: 'FEtopics' } };
    const other = { ...request, path: '/youtubei/v1/next' };
    const continuation = { ...request, payload: { continuation: 'fixture' } };
    for (const unchanged of [home, other, continuation]) {
        assert.equal(watchLaterBrowseRequest(unchanged), unchanged);
    }
});
