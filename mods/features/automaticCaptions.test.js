import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.window = { localStorage: { 'ytaf-configuration': '{}' } };
let active;
const player = new EventTarget();
player.getOption = () => active;
player.setOption = (namespace, key, value) => {
    assert.equal(namespace, 'captions');
    assert.equal(key, 'track');
    active = value;
};
globalThis.document = { querySelector: () => player };
const { configWrite } = await import('../config.js');
await import('./automaticCaptions.js');

test('clears only automatic captions while the opt-in setting is active', async () => {
    active = { kind: 'asr', vss_id: 'a.en' };
    player.dispatchEvent(new Event('onCaptionsTrackListChanged'));
    assert.equal(active.kind, 'asr');
    configWrite('disableAutomaticCaptions', true);
    assert.deepEqual(active, {});
    active = { vss_id: '.en' };
    player.dispatchEvent(new Event('captionssettingschanged'));
    assert.equal(active.vss_id, '.en');
    active = { vss_id: 'a.en' };
    await new Promise(resolve => setTimeout(resolve, 460));
    assert.deepEqual(active, {});
    configWrite('disableAutomaticCaptions', false);
    active = { kind: 'asr' };
    player.dispatchEvent(new Event('onStateChange'));
    assert.equal(active.kind, 'asr');
});
