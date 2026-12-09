export function findFeedbackPanelAction(response, labels) {
    const normalize = value => value?.normalize('NFKC').replace(/[‘’]/g, "'").trim().toLowerCase();
    const expected = new Set(labels.map(normalize).filter(Boolean));
    const rows = response?.content?.engagementPanelSectionListRenderer?.content?.listViewModel?.listItems;
    if (!Array.isArray(rows)) return;
    const matches = rows.map(row => row?.listItemViewModel).filter(item => {
        const title = item?.title;
        const text = title?.content || title?.simpleText || title?.runs?.map(run => run.text).join('');
        return typeof text === 'string' && expected.has(normalize(text));
    });
    if (matches.length === 1) return matches[0].rendererContext?.commandContext?.onTap?.innertubeCommand;
}
