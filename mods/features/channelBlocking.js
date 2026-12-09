import { configRead } from '../config.js';

const knownOwners = new Map();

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
    const references = [
        { id: tile?.channelId || lockup?.channelId || video?.channelId },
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
