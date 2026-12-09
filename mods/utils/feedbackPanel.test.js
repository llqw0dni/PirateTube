import assert from 'node:assert/strict';
import test from 'node:test';
import { findFeedbackPanelAction } from './feedbackPanel.js';

const row = (content, innertubeCommand) => ({ listItemViewModel: {
    title: { content },
    rendererContext: { commandContext: { onTap: { innertubeCommand } } },
} });
const panel = (...listItems) => ({ content: { engagementPanelSectionListRenderer: {
    content: { listViewModel: { listItems } },
} } });
const notInterested = row('Not interested', { feedbackEndpoint: { feedbackToken: 'test-token' } });
const channelDialog = { clickTrackingParams: 'fixture', openPopupAction: { popup: {} } };
const channel = row('Don’t recommend channel', channelDialog);

test('selects the native channel confirmation without relying on token position', () => {
    assert.equal(findFeedbackPanelAction(panel(channel, notInterested), ["Don't recommend channel"]), channelDialog);
    assert.deepEqual(findFeedbackPanelAction(panel(channel, notInterested), ['Not interested']),
        { feedbackEndpoint: { feedbackToken: 'test-token' } });
});

test('missing or ambiguous actions never fall back to another feedback command', () => {
    assert.equal(findFeedbackPanelAction(panel(notInterested), ["Don't recommend channel"]), undefined);
    assert.equal(findFeedbackPanelAction(panel(channel, channel), ["Don't recommend channel"]), undefined);
});
