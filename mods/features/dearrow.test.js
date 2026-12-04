import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.window = { localStorage: { 'ytaf-configuration': '{}' } };
const { configWrite } = await import('../config.js');
const { brandVideoCards, withBrandedResponses } = await import('./dearrow.js');

const tile = (id, fields = {}) => ({ tileRenderer: {
  contentId: id,
  style: 'TILE_STYLE_YTLR_DEFAULT',
  metadata: { tileMetadataRenderer: { title: { simpleText: 'Original' } } },
  ...fields
} });
const lockup = (id, contentType = 'LOCKUP_CONTENT_TYPE_VIDEO') => ({ lockupViewModel: {
  contentId: id,
  contentType,
  metadata: { lockupMetadataViewModel: { title: { content: 'Original' } } }
} });

test('brands shelf and continuation cards, skips Shorts and non-video cards, and deduplicates IDs', async () => {
  const ids = [];
  globalThis.fetch = async url => {
    ids.push(new URL(url).searchParams.get('videoID'));
    return { ok: true, json: async () => ({
      titles: [{ votes: 1, title: 'Other' }, { votes: 7, title: 'Replacement' }]
    }) };
  };
  const direct = tile('12345678901');
  const fallback = tile(undefined, { onSelectCommand: { watchEndpoint: { videoId: '12345678902' } } });
  const video = lockup('12345678901');
  const shorts = tile('12345678903', { tvhtml5TileRendererType: 'TVHTML5_TILE_RENDERER_TYPE_SHORTS' });
  const reel = tile('12345678904', { onSelectCommand: { reelWatchEndpoint: { videoId: '12345678904' } } });
  const shortLockup = lockup('12345678905', 'LOCKUP_CONTENT_TYPE_SHORT');
  const playlist = lockup('12345678906', 'LOCKUP_CONTENT_TYPE_PLAYLIST');
  const response = {
    contents: { shelfRenderer: { content: { horizontalListRenderer: { items: [direct, shorts, reel] } } } },
    continuationContents: { horizontalListContinuation: { items: [fallback, video, shortLockup, playlist, tile()] } }
  };
  assert.equal(await brandVideoCards(response), response);
  assert.deepEqual(ids, ['12345678901', '12345678902']);
  for (const card of [direct, fallback]) assert.equal(card.tileRenderer.metadata.tileMetadataRenderer.title.simpleText, 'Replacement');
  for (const card of [shorts, reel]) assert.equal(card.tileRenderer.metadata.tileMetadataRenderer.title.simpleText, 'Original');
  assert.equal(video.lockupViewModel.metadata.lockupMetadataViewModel.title.content, 'Replacement');
});

test('delivers the branded response before completion, even when lookup resolves asynchronously', async () => {
  let release;
  globalThis.fetch = () => new Promise(resolve => { release = resolve; });
  class Observable {
    constructor(subscribe) { this.subscribe = subscribe; }
  }
  const item = tile('12345678907');
  const source = new Observable(subscriber => {
    subscriber.next({ items: [item] });
    subscriber.complete();
  });
  const events = [];
  const done = new Promise((resolve, reject) => {
    withBrandedResponses(source).subscribe({
      next(response) { events.push(response.items[0].tileRenderer.metadata.tileMetadataRenderer.title.simpleText); },
      error: reject,
      complete: resolve
    });
  });
  await Promise.resolve();
  assert.deepEqual(events, []);
  release({ ok: true, json: async () => ({ titles: [{ votes: 1, title: 'Before render' }] }) });
  await done;
  assert.deepEqual(events, ['Before render']);
});

test('returns original cards after a branding error and makes no requests when disabled', async () => {
  let requests = 0;
  globalThis.fetch = async () => {
    requests++;
    throw new Error('offline');
  };
  const card = tile('12345678908');
  await brandVideoCards({ items: [card] });
  assert.equal(card.tileRenderer.metadata.tileMetadataRenderer.title.simpleText, 'Original');
  assert.equal(requests, 1);
  configWrite('enableDeArrow', false);
  await brandVideoCards({ items: [card] });
  assert.equal(requests, 1);
});
