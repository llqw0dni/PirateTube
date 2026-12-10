import { configChangeEmitter, configRead } from '../config.js';
import { EVENTS } from '../utils/Captions.js';
import { onPlayer } from '../utils/Player.js';

export function isAutomaticCaption(track) {
    return track?.kind === 'asr' || /^a\./.test(track?.vss_id || '');
}

onPlayer(player => {
    let videoId;
    let playbackNonce;
    let retry;
    const suppress = () => {
        if (!configRead('disableAutomaticCaptions')) return;
        const active = player.getOption?.('captions', 'track');
        if (isAutomaticCaption(active)) player.setOption?.('captions', 'track', {});
    };
    const applyPreference = () => {
        clearTimeout(retry);
        if (!configRead('disableAutomaticCaptions')) return;
        suppress();
        // Catch a late startup track without clearing later manual selections.
        retry = setTimeout(suppress, 400);
    };
    const checkVideo = () => {
        const data = player.getVideoData?.();
        if (!data?.video_id) return;
        const changed = videoId !== data.video_id ||
            (playbackNonce && data.cpn && playbackNonce !== data.cpn);
        if (changed) playbackNonce = undefined;
        videoId = data.video_id;
        playbackNonce = data.cpn || playbackNonce;
        if (changed) applyPreference();
    };
    for (const event of [EVENTS.YT_STATE_CHANGE, EVENTS.YT_CAPTIONS_TRACKLIST_CHANGED, 'onPlaybackStartExternal']) {
        player.addEventListener(event, checkVideo);
    }
    configChangeEmitter.addEventListener(EVENTS.CONFIG_CHANGE, event => {
        if (event.detail.key === 'disableAutomaticCaptions') applyPreference();
    });
    checkVideo();
});
