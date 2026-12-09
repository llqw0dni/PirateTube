export const watchLaterPlaylistId = 'VLWL';
export const watchLaterSidebarId = 'FEwetube_watch_later';

export function watchLaterBrowseRequest(request) {
    if (request?.payload?.browseId !== watchLaterSidebarId ||
        !/(?:^|\/)browse(?:\?|$)/.test(request.path)) return request;

    // The local feed ID keeps the guide active. The server still receives the
    // real playlist ID with the current account and original request context.
    return { ...request, payload: { ...request.payload, browseId: watchLaterPlaylistId } };
}

export function storedGuideId(id) {
    return id === watchLaterSidebarId ? watchLaterPlaylistId : id;
}
