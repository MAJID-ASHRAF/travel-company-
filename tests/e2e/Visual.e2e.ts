import { expect, takeSnapshot, test } from '@chromatic-com/playwright';

test.describe('Visual testing', () => {
  test.describe('Static pages', () => {
    test('should take screenshot of the homepage', async ({ page }, testInfo) => {
      await page.goto('/');

      await expect(page.getByRole('heading', { name: 'Go farther. Feel closer.' })).toBeVisible();

      await takeSnapshot(page, testInfo);
    });

    test('should take screenshot of the destinations page', async ({ page }, testInfo) => {
      await page.goto('/destinations');
      await expect(page.getByRole('heading', { name: 'Destinations that stay with you' })).toBeVisible();

      await takeSnapshot(page, testInfo);
    });

    test('should take screenshot of the about page', async ({ page }, testInfo) => {
      await page.goto('/about');

      await expect(page.getByRole('heading', { name: 'Travel with meaning, not a checklist.' })).toBeVisible();

      await takeSnapshot(page, testInfo);
    });

    test('should take screenshot of the destination details page', async ({ page }, testInfo) => {
      await page.goto('/destinations/italy');
      await expect(page.getByRole('heading', { name: 'Italy' })).toBeVisible();

      await takeSnapshot(page, testInfo);
    });

    test('should take screenshot of the French homepage', async ({ page }, testInfo) => {
      await page.goto('/fr');

      await expect(page.locator('h1')).toBeVisible();

      await takeSnapshot(page, testInfo);
    });
  });
});
