import { configChangeEmitter, configRead } from '../config.js';
import { EVENTS } from '../utils/Captions.js';
import { onPlayer } from '../utils/Player.js';

export function isAutomaticCaption(track) {
    return track?.kind === 'asr' || /^a\./.test(track?.vss_id || '');
}

onPlayer(player => {
    let retry;
    const suppress = () => {
        if (!configRead('disableAutomaticCaptions')) return;
        const active = player.getOption?.('captions', 'track');
        if (isAutomaticCaption(active)) player.setOption?.('captions', 'track', {});
    };
    const check = () => {
        suppress();
        clearTimeout(retry);
        // Some TV player builds apply their start-of-video track after the state event.
        retry = setTimeout(suppress, 400);
    };
    for (const event of [EVENTS.YT_STATE_CHANGE, EVENTS.YT_CAPTIONS_TRACKLIST_CHANGED, EVENTS.YT_CAPTIONS_SETTINGS_CHANGED]) {
        player.addEventListener(event, check);
    }
    configChangeEmitter.addEventListener(EVENTS.CONFIG_CHANGE, event => {
        if (event.detail.key === 'disableAutomaticCaptions') check();
    });
    check();
});
