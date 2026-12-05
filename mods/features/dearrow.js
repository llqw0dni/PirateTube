import { configRead } from '../config.js';

const branding = new Map();
const timeoutMs = 900;
const maxRequestsPerResponse = 24;

function getBranding(videoId) {
  if (branding.has(videoId)) return branding.get(videoId);

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timer;
  const timeout = new Promise(resolve => {
    timer = setTimeout(() => {
      controller?.abort();
      resolve(null);
    }, timeoutMs);
  });
  const result = fetch(
    `https://sponsor.ajay.app/api/branding?videoID=${encodeURIComponent(videoId)}`,
    controller ? { signal: controller.signal } : undefined
  ).then(response => response.ok ? response.json() : null).catch(() => null);
  const request = Promise.race([result, timeout]).then(data => {
    clearTimeout(timer);
    if (!data && branding.get(videoId) === request) branding.delete(videoId);
    return data;
  });
  if (branding.size >= 500) branding.delete(branding.keys().next().value);
  branding.set(videoId, request);
  return request;
}

function bestCandidate(candidates, isUsable) {
  if (!Array.isArray(candidates)) return undefined;
  return candidates.reduce((best, candidate) =>
    candidate && isUsable(candidate) && (!best || candidate.votes >= best.votes) ? candidate : best,
  undefined);
}

function videoCard(item) {
  const tile = item.tileRenderer;
  const lockup = item.lockupViewModel;
  if (tile) {
    const type = tile.tvhtml5TileRendererType || tile.tvhtml5ShelfRendererType;
    const select = tile.onSelectCommand;
    const title = tile.metadata?.tileMetadataRenderer?.title;
    if (type?.includes('SHORTS') || select?.reelWatchEndpoint || select?.watchPlaylistEndpoint) return;
    if (!select?.watchEndpoint && tile.style && tile.style !== 'TILE_STYLE_YTLR_DEFAULT') return;
    if (typeof title?.simpleText !== 'string') return;
    return {
      id: tile.contentId || select?.watchEndpoint?.videoId,
      title,
      titleKey: 'simpleText',
      image: tile.header?.tileHeaderRenderer?.thumbnail,
      imageKey: 'thumbnails'
    };
  }
  if (lockup?.contentType !== 'LOCKUP_CONTENT_TYPE_VIDEO') return;
  const title = lockup.metadata?.lockupMetadataViewModel?.title;
  if (typeof title?.content !== 'string') return;
  return {
    id: lockup.contentId || lockup.rendererContext?.commandContext?.onTap?.innertubeCommand?.watchEndpoint?.videoId,
    title,
    titleKey: 'content',
    image: lockup.contentImage?.thumbnailViewModel?.image,
    imageKey: 'sources'
  };
}

export async function brandVideoCards(response) {
  if (!configRead('enableDeArrow')) return response;
  const cards = new Map();
  const pending = [response];
  const seen = new WeakSet();
  while (pending.length) {
    const item = pending.pop();
    if (!item || typeof item !== 'object' || seen.has(item) || item.adSlotRenderer) continue;
    seen.add(item);
    const card = videoCard(item);
    if (typeof card?.id === 'string' && /^[\w-]{11}$/.test(card.id)) {
      if (!cards.has(card.id)) cards.set(card.id, []);
      cards.get(card.id).push(card);
    }
    const children = Object.values(item);
    for (let i = children.length - 1; i >= 0; i--) {
      if (children[i] && typeof children[i] === 'object') pending.push(children[i]);
    }
  }
  const entries = Array.from(cards).filter(([id], index) => index < maxRequestsPerResponse || branding.has(id));
  await Promise.all(entries.map(async ([id, occurrences]) => {
    const data = await getBranding(id);
    if (!data || !configRead('enableDeArrow')) return;
    const title = bestCandidate(data.titles, candidate => typeof candidate.title === 'string' && candidate.title.trim());
    const thumbnail = configRead('enableDeArrowThumbnails') &&
      bestCandidate(data.thumbnails, candidate => Number.isFinite(candidate.timestamp) && candidate.timestamp >= 0);
    for (const card of occurrences) {
      if (title) card.title[card.titleKey] = title.title;
      if (thumbnail && card.image) {
        card.image[card.imageKey] = [{
          url: `https://dearrow-thumb.ajay.app/api/v1/getThumbnail?videoID=${id}&time=${thumbnail.timestamp}`,
          width: 1280,
          height: 720
        }];
      }
    }
  }));
  return response;
}

export function withBrandedResponses(source) {
  return new source.constructor(subscriber => {
    let delivery = Promise.resolve();
    return source.subscribe({
      next(response) {
        delivery = delivery.then(async () => {
          if (subscriber.closed) return;
          try {
            await brandVideoCards(response);
          } catch (error) {
            console.warn('DeArrow could not process the TV response', error);
          }
          if (!subscriber.closed) subscriber.next(response);
        });
      },
      error(error) {
        delivery.then(() => subscriber.error(error));
      },
      complete() {
        delivery.then(() => subscriber.complete());
      }
    });
  });
}

function install() {
  let client;
  for (const registry of Object.values(window._yttv || {})) {
    if (!registry?.mappings || typeof registry.get !== 'function') continue;
    try {
      client = registry.get('KabukiInnerTubeClient');
      if (typeof client?.fetch === 'function') break;
    } catch {
      // Some registries are present before the TV client is registered.
    }
  }
  if (!client?.fetch) {
    setTimeout(install, 100);
    return;
  }
  const fetchResponse = client.fetch;
  client.fetch = function (request) {
    const response = fetchResponse.apply(this, arguments);
    if (!configRead('enableDeArrow') || typeof response?.subscribe !== 'function' ||
        !/^\/youtubei\/v1\/(browse|next|search)(?:\?|$)/.test(request?.path)) {
      return response;
    }
    return withBrandedResponses(response);
  };
}

export default install;
