import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.window = { localStorage: { 'ytaf-configuration': '{}' } };
let active;
let videoId = 'first';
const player = new EventTarget();
player.getVideoData = () => ({ video_id: videoId });
player.getOption = () => active;
player.setOption = (namespace, key, value) => {
    assert.equal(namespace, 'captions');
    assert.equal(key, 'track');
    active = value;
};
globalThis.document = { querySelector: () => player };
const { configWrite } = await import('../config.js');
await import('./automaticCaptions.js');

test('clears only automatic captions while the opt-in setting is active', (t) => {
    t.mock.timers.enable({ apis: ['Date', 'setInterval'] });
    active = { kind: 'asr', vss_id: 'a.en' };
    player.dispatchEvent(new Event('onCaptionsTrackListChanged'));
    assert.equal(active.kind, 'asr');
    configWrite('disableAutomaticCaptions', true);
    assert.deepEqual(active, {});
    active = { vss_id: '.en' };
    player.dispatchEvent(new Event('captionssettingschanged'));
    assert.equal(active.vss_id, '.en');
    active = { vss_id: 'a.en' };
    t.mock.timers.tick(1000);
    assert.deepEqual(active, {});
    t.mock.timers.tick(2100);
    active = { kind: 'asr', vss_id: 'a.en' };
    player.dispatchEvent(new Event('captionssettingschanged'));
    player.dispatchEvent(new Event('onStateChange'));
    assert.equal(active.kind, 'asr');
    videoId = 'second';
    player.dispatchEvent(new Event('onPlaybackStartExternal'));
    assert.deepEqual(active, {});
    active = { vss_id: '.en' };
    videoId = 'third';
    player.dispatchEvent(new Event('onStateChange'));
    assert.equal(active.vss_id, '.en');

    configWrite('disableAutomaticCaptions', false);
    active = { kind: 'asr' };
    player.dispatchEvent(new Event('onStateChange'));
    assert.equal(active.kind, 'asr');
});
