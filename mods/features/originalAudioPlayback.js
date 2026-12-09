import { configRead } from '../config.js';
import { isOriginalPlaybackTrack } from './originalMedia.js';

let videoId;
let playbackNonce;
let finished = false;
let startTime = 0;
let initialTrackId;
let timer;

function chooseOriginal() {
    const player = document.querySelector('.html5-video-player');
    const data = player?.getVideoData?.();
    if (!data?.video_id) return;
    if (videoId !== data.video_id || (data.cpn && playbackNonce && data.cpn !== playbackNonce)) {
        videoId = data.video_id;
        finished = false;
        startTime = Date.now();
        initialTrackId = undefined;
    }
    playbackNonce = data.cpn || playbackNonce;
    if (finished || !configRead('disableAutomaticDubbing')) return;
    if (Date.now() - startTime > 10000) {
        finished = true;
        return;
    }

    const active = player.getAudioTrack?.();
    if (!active?.id || active.id === 'und') return;
    if (initialTrackId && initialTrackId !== active.id) {
        finished = true;
        return;
    }
    initialTrackId = active.id;
    const tracks = player.getAvailableAudioTracks?.();
    const original = Array.isArray(tracks) ? tracks.find(isOriginalPlaybackTrack) : undefined;
    if (!original || typeof player.setAudioTrack !== 'function') return;
    finished = true;
    if (active.id !== original.id) player.setAudioTrack(original);
}

function checkAfterMediaStart(event) {
    if (event.target?.tagName !== 'VIDEO' || !configRead('disableAutomaticDubbing')) return;
    clearInterval(timer);
    let attempts = 0;
    timer = setInterval(() => {
        try {
            chooseOriginal();
        } catch (error) {
            finished = true;
            console.warn('WeTube: could not prefer the original audio track', error);
        }
        if (finished || ++attempts >= 40) clearInterval(timer);
    }, 250);
}

document.addEventListener('loadedmetadata', checkAfterMediaStart, true);
document.addEventListener('play', checkAfterMediaStart, true);
