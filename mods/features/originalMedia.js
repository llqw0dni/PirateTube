import { configRead } from '../config.js';

const originalTitles = new Map();

function text(value) {
    const candidate = typeof value === 'string' ? value : value?.simpleText || value?.content ||
        (Array.isArray(value?.runs) ? value.runs.map(run => run?.text).join('') : undefined);
    return typeof candidate === 'string' ? candidate.trim() : undefined;
}

function explicitOriginalTitle(renderer) {
    return text(renderer?.originalTitle) || text(renderer?.untranslatedTitle);
}

export function originalTitleFor(videoId, ...metadata) {
    const explicit = metadata.map(explicitOriginalTitle).find(Boolean);
    if (videoId && explicit) {
        originalTitles.set(videoId, explicit);
        if (originalTitles.size > 2000) originalTitles.delete(originalTitles.keys().next().value);
    }
    return configRead('disableAutomaticTitleTranslations') ? explicit || originalTitles.get(videoId) : undefined;
}

export function preferOriginalAudio(response) {
    if (!configRead('disableAutomaticDubbing')) return;
    const tracks = [...(response.streamingData?.adaptiveFormats || []), ...(response.streamingData?.formats || [])]
        .map(format => format.audioTrack).filter(track => track?.id);
    const original = tracks.find(track => track.isOriginal === true || track.audioTrackType === 'AUDIO_TRACK_TYPE_ORIGINAL')
        || tracks.find(track => track.isAutoDubbed !== true && /\boriginal\)?$/i.test(text(track.displayName) || ''));
    if (!original) return;
    for (const track of tracks) {
        track.audioIsDefault = track.id === original.id;
    }
}

export function isOriginalPlaybackTrack(track) {
    if (track?.isOriginal === true || track?.audioTrackType === 'AUDIO_TRACK_TYPE_ORIGINAL') return true;
    const encoded = typeof track?.id === 'string' ? track.id.split(';')[1] : '';
    if (!encoded) return false;
    try {
        const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
        return atob(base64).includes('\x05acont\x12\x08original');
    } catch {
        return false;
    }
}

const titleLookups = new Map();
const pendingTitles = [];
let activeTitleLookups = 0;

async function drainTitleLookups() {
    if (activeTitleLookups >= 6 || !pendingTitles.length) return;
    const { id, resolve } = pendingTitles.shift();
    activeTitleLookups++;
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 2000);
    try {
        const video = encodeURIComponent(`https://www.youtube.com/watch?v=${id}`);
        const response = await fetch(`https://www.youtube.com/oembed?format=json&url=${video}`, {
            credentials: 'omit',
            signal: abort.signal
        });
        resolve(response.ok ? text((await response.json()).title) : undefined);
    } catch {
        resolve(undefined);
    } finally {
        clearTimeout(timeout);
        activeTitleLookups--;
        drainTitleLookups();
    }
}

export function loadOriginalTitle(id) {
    if (!configRead('disableAutomaticTitleTranslations') || !/^[\w-]{11}$/.test(id)) return;
    const original = originalTitles.get(id);
    if (original) return Promise.resolve(original);
    const cached = titleLookups.get(id);
    if (cached?.expires > Date.now()) return cached.promise;
    if (pendingTitles.length >= 96) return;
    if (titleLookups.size >= 1000) titleLookups.delete(titleLookups.keys().next().value);
    const entry = { expires: Infinity };
    entry.promise = new Promise(resolve => pendingTitles.push({ id, resolve })).then(title => {
        entry.expires = Date.now() + (title ? 15 * 60 : 30) * 1000;
        return title;
    });
    titleLookups.set(id, entry);
    drainTitleLookups();
    return entry.promise;
}
