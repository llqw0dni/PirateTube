import { configRead } from '../config.js';

const knownOwners = new Map();
const pendingOwners = new Map();

export function isChannelId(id) {
    return typeof id === 'string' && /^UC[\w-]{22}$/.test(id);
}

export function videoChannel(item) {
    const tile = item.tileRenderer;
    const lockup = item.lockupViewModel;
    const video = item.videoRenderer || item.compactVideoRenderer || item.playlistVideoRenderer;
    if (!tile && !video && lockup?.contentType !== 'LOCKUP_CONTENT_TYPE_VIDEO') return;
    if (tile && !tile.onSelectCommand?.watchEndpoint) return;

    const id = tile?.onSelectCommand?.watchEndpoint?.videoId || lockup?.contentId || video?.videoId;
    if (!id) return;
    const metadata = tile?.metadata?.tileMetadataRenderer;
    const parts = lockup?.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows
        ?.flatMap(row => row.metadataParts || []) || [];
    const byline = metadata?.lines?.[0]?.lineRenderer?.items?.[0]?.lineItemRenderer?.text;
    const ownerRuns = video?.ownerText?.runs || video?.shortBylineText?.runs ||
        video?.longBylineText?.runs || byline?.runs || [];
    const menu = tile?.onLongPressCommand?.showMenuCommand ||
        lockup?.rendererContext?.commandContext?.onLongPress?.innertubeCommand?.showMenuCommand;
    const menuOwners = (menu?.menu?.menuRenderer?.items || [])
        .map(row => row.menuNavigationItemRenderer?.navigationEndpoint?.browseEndpoint?.browseId)
        .filter(isChannelId);
    const displayName = byline?.simpleText || parts[0]?.text?.content;
    const references = [
        { id: tile?.channelId || lockup?.channelId || video?.channelId },
        ...(new Set(menuOwners).size === 1 ? [{ id: menuOwners[0], name: displayName }] : []),
        ...ownerRuns.map(run => ({ id: run.navigationEndpoint?.browseEndpoint?.browseId, name: run.text })),
        ...parts.flatMap(({ text }) => (text?.commandRuns || []).map(run => ({
            id: run.onTap?.innertubeCommand?.browseEndpoint?.browseId,
            name: text.content
        })))
    ];
    const owner = references.find(reference => isChannelId(reference.id));
    if (owner) {
        rememberOwner(id, owner);
        return owner;
    }
    return knownOwners.get(id);
}

export function rememberOwner(videoId, owner) {
    if (!videoId || !isChannelId(owner?.id)) return;
    knownOwners.delete(videoId);
    knownOwners.set(videoId, owner);
    if (knownOwners.size > 2000) knownOwners.delete(knownOwners.keys().next().value);
}

export function filterBlockedChannels(response) {
    if (!response?.responseContext) return;
    const details = response.videoDetails;
    if (details) rememberOwner(details.videoId, { id: details.channelId, name: details.author });

    const ids = new Set((configRead('blockedChannels') || []).map(channel => channel.id));
    const pending = [response.contents, response.continuationContents, response.onResponseReceivedActions,
        response.onResponseReceivedCommands, response.onResponseReceivedEndpoints];
    while (pending.length) {
        const node = pending.pop();
        if (!node || typeof node !== 'object') continue;
        if (Array.isArray(node)) {
            for (let index = node.length - 1; index >= 0; index--) {
                const child = node[index];
                if (child && typeof child === 'object' && ids.has(videoChannel(child)?.id)) {
                    node.splice(index, 1);
                } else {
                    pending.push(child);
                }
            }
        } else {
            pending.push(...Object.values(node));
        }
    }
}

function candidateForLookup(item, names) {
    const tile = item.tileRenderer;
    const lockup = item.lockupViewModel;
    const watchEndpoint = tile?.onSelectCommand?.watchEndpoint ||
        lockup?.rendererContext?.commandContext?.onTap?.innertubeCommand?.watchEndpoint;
    const id = watchEndpoint?.videoId || tile?.contentId || lockup?.contentId;
    if (!watchEndpoint || !/^[\w-]{11}$/.test(id || '') || videoChannel(item)) return;
    const line = tile?.metadata?.tileMetadataRenderer?.lines?.[0]?.lineRenderer?.items?.[0]?.lineItemRenderer?.text;
    const part = lockup?.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts?.[0];
    const hint = line?.simpleText || line?.runs?.[0]?.text || part?.text?.content;
    if (names.has(hint?.trim().toLowerCase())) return { ...watchEndpoint, videoId: id };
}

export async function resolveBlockedChannelCandidates(response, getVideoOwner) {
    const blocked = configRead('blockedChannels') || [];
    const names = new Set(blocked.map(channel => channel.name?.trim().toLowerCase()).filter(Boolean));
    if (!names.size) return;
    const pending = [response.contents, response.continuationContents, response.onResponseReceivedActions,
        response.onResponseReceivedCommands, response.onResponseReceivedEndpoints];
    const matches = new Map();
    while (pending.length && matches.size < 12) {
        const node = pending.pop();
        if (!node || typeof node !== 'object') continue;
        const endpoint = candidateForLookup(node, names);
        if (endpoint) matches.set(endpoint.videoId, endpoint);
        const children = Array.isArray(node) ? node : Object.values(node);
        for (let index = children.length - 1; index >= 0; index--) pending.push(children[index]);
    }
    await Promise.all([...matches.values()].map(endpoint => {
        const id = endpoint.videoId;
        if (pendingOwners.has(id)) return pendingOwners.get(id);
        if (pendingOwners.size >= 12) return;
        let timer;
        const timeout = new Promise(resolve => { timer = setTimeout(resolve, 2500); });
        const lookup = Promise.resolve().then(() => getVideoOwner(endpoint))
            .then(owner => rememberOwner(id, owner)).catch(() => undefined);
        const result = Promise.race([timeout, lookup]).finally(() => {
            clearTimeout(timer);
            pendingOwners.delete(id);
        });
        pendingOwners.set(id, result);
        return result;
    }));
    filterBlockedChannels(response);
}
