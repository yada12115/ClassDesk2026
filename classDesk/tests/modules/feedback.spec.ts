import { expect, test } from '../../fixtures/fixture';

test.describe('Feedback module', () => {
  test('opens the feedback form without saving or opening WhatsApp', async ({ page, feedbackPage }) => {
    await feedbackPage.open();

    await expect(page).toHaveURL(/\/feedback$/);
    await expect(feedbackPage.heading).toBeVisible();
    await feedbackPage.openAddFeedbackForm();

    await expect(feedbackPage.studentSearchInput).toBeVisible();
    await expect(feedbackPage.messageInput).toBeVisible();
    await expect(feedbackPage.firstStarButton).toBeVisible();
    await expect(feedbackPage.saveFeedbackButton).toBeVisible();
  });
});
