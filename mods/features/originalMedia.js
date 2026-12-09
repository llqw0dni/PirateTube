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
