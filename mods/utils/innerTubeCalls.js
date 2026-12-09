import { findFeedbackPanelAction } from './feedbackPanel.js';
import resolveCommand from '../resolveCommand.js';

function requestNextAndNavigateChannel(params) {
    const watchEndpoint = params.tileRenderer?.onSelectCommand?.watchEndpoint ||
        params.lockupViewModel?.rendererContext?.commandContext?.onTap?.innertubeCommand?.watchEndpoint;
    return getVideoOwner(watchEndpoint).then(owner => {
        if (owner?.navigationEndpoint) resolveCommand(owner.navigationEndpoint);
    }).catch(error => console.warn('WeTube: could not open channel', error));
}

export async function getVideoOwner(watchEndpoint) {
    if (!watchEndpoint?.videoId) return;
    const mappings = Object.values(window._yttv).find(a => a && a.mappings);
    const CurrentIdentityService = mappings.get('CurrentIdentityService');
    const KabukiInnerTubeClient = mappings.get('KabukiInnerTubeClient');
    const { videoId, params: paramsValue } = watchEndpoint;
    const randomDelay = Math.floor(Math.random() * 2000);

    const identity = await CurrentIdentityService.get();
    return new Promise((resolve, reject) => {
        const request = {
            identity,
            isPrefetch: false,
            weTubeOwnerLookup: true,
            path: '/youtubei/v1/next',
            payload: {
                videoId,
                params: paramsValue,
                racyCheckOk: true,
                contentCheckOk: true,
                playbackContext: {
                    lactMilliseconds: randomDelay,
                    isLyricsMode: false
                },
                autonavState: 'STATE_NONE',
                mdxContext: {
                    mdxReceiverContext: {
                        mdxConnectedDevices: []
                    }
                }
            },
            clickTracking: {
                clickTrackingParams: null,
            }
        }

        KabukiInnerTubeClient.fetch(request).subscribe({
            next(response) {
                const sections = response?.contents?.singleColumnWatchNextResults?.results?.results?.contents || [];
                const metadata = sections.flatMap(section => section.itemSectionRenderer?.contents || [])
                    .find(item => item.videoMetadataRenderer)?.videoMetadataRenderer;
                const owner = metadata?.owner?.videoOwnerRenderer;
                const navigationEndpoint = owner?.navigationEndpoint;
                const id = navigationEndpoint?.browseEndpoint?.browseId;
                const name = owner?.title?.simpleText || owner?.title?.runs?.map(run => run.text).join('');
                resolve(id ? { id, name, navigationEndpoint } : undefined);
            },
            error: reject,
            complete: () => resolve(undefined)
        });
    });
}

function getGuide() {
    const mappings = Object.values(window._yttv).find(a => a && a.mappings);
    const KabukiInnerTubeClient = mappings.get('KabukiInnerTubeClient');

    const request = {
        path: '/youtubei/v1/guide'
    };

    return new Promise((resolve, _) => {
        KabukiInnerTubeClient.fetch(request).subscribe((response) => {
           resolve(response);
        });
    });
}

// Recursively find a feedbackToken inside a (possibly nested) innertube command.
// The "Not interested" / "Don't recommend channel" panel items carry their token either
// directly (onTap.innertubeCommand.feedbackEndpoint) or wrapped in an openPopupAction
// (onTap.innertubeCommand.openPopupAction...commandExecutorCommand.commands[].feedbackEndpoint).
function findFeedbackToken(obj) {
    if (!obj || typeof obj !== 'object') return null;
    if (typeof obj.feedbackToken === 'string') return obj.feedbackToken;
    for (const value of Object.values(obj)) {
        const token = findFeedbackToken(value);
        if (token) return token;
    }
    return null;
}

function getFeedbackPanelAction(panelId, params, labels) {
    const mappings = Object.values(window._yttv).find(a => a && a.mappings);
    const client = mappings.get('KabukiInnerTubeClient');
    const request = { path: '/youtubei/v1/get_panel', payload: { panelId, params } };
    return new Promise((resolve, reject) => {
        client.fetch(request).subscribe({
            next: response => resolve(findFeedbackPanelAction(response, labels)),
            error: reject,
            complete: () => resolve(undefined),
        });
    });
}

// Send a feedback token (e.g. "Not interested" / "Don't recommend channel") to YouTube.
// The response may contain a followUpDialog with dismissal reasons that should be
// presented to the user (see markFeedback in resolveCommand.js).
function sendFeedbackToken(feedbackToken) {
    const mappings = Object.values(window._yttv).find(a => a && a.mappings);
    const KabukiInnerTubeClient = mappings.get('KabukiInnerTubeClient');

    const request = {
        path: '/youtubei/v1/feedback',
        payload: {
            feedbackTokens: [feedbackToken]
        }
    };

    return new Promise((resolve, reject) => {
        KabukiInnerTubeClient.fetch(request).subscribe((response) => {
            resolve(response);
        }, reject);
    });
}

export {
    requestNextAndNavigateChannel,
    getGuide,
    findFeedbackToken,
    getFeedbackPanelAction,
    sendFeedbackToken
}