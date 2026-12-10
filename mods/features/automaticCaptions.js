import { configChangeEmitter, configRead } from '../config.js';
import { EVENTS } from '../utils/Captions.js';
import { onPlayer } from '../utils/Player.js';

export function isAutomaticCaption(track) {
    return track?.kind === 'asr' || /^a\./.test(track?.vss_id || '');
}

onPlayer(player => {
    let videoId;
    let playbackNonce;
    let playbackStarted = false;
    let retry;
    const suppress = () => {
        if (!configRead('disableAutomaticCaptions')) return;
        const active = player.getOption?.('captions', 'track');
        if (isAutomaticCaption(active)) player.setOption?.('captions', 'track', {});
    };
    const applyPreference = () => {
        clearInterval(retry);
        if (!configRead('disableAutomaticCaptions')) return;
        suppress();
        // Track preferences can be applied several frames after playback begins.
        // Stop checking after startup so a later manual track choice is respected.
        const deadline = Date.now() + 3000;
        retry = setInterval(() => {
            if (Date.now() >= deadline) clearInterval(retry);
            else suppress();
        }, 200);
    };
    const checkVideo = () => {
        const data = player.getVideoData?.();
        if (!data?.video_id) return;
        const changed = videoId !== data.video_id ||
            (playbackNonce && data.cpn && playbackNonce !== data.cpn);
        if (changed) {
            playbackNonce = undefined;
            playbackStarted = false;
        }
        videoId = data.video_id;
        playbackNonce = data.cpn || playbackNonce;
        if (changed) applyPreference();
    };
    for (const event of [EVENTS.YT_STATE_CHANGE, EVENTS.YT_CAPTIONS_TRACKLIST_CHANGED]) {
        player.addEventListener(event, checkVideo);
    }
    player.addEventListener('onPlaybackStartExternal', () => {
        checkVideo();
        if (playbackStarted || !videoId) return;
        playbackStarted = true;
        applyPreference();
    });
    configChangeEmitter.addEventListener(EVENTS.CONFIG_CHANGE, event => {
        if (event.detail.key === 'disableAutomaticCaptions') applyPreference();
    });
    checkVideo();
});
