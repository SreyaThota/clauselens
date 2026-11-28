import { test, expect } from '@playwright/test';

test.describe('Keyboard-Only Navigation', () => {
  test('user can navigate, select contracts, inspect quotes, and review fields using only the keyboard', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // 1. Tab into the page to reach the 20-second trust demo link
    let reachedTrustDemo = false;
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab');
      const focusedHref = await page.evaluate(() => (document.activeElement as HTMLAnchorElement)?.getAttribute('href'));
      if (focusedHref && focusedHref.includes('synthetic_06')) {
        reachedTrustDemo = true;
        break;
      }
    }
    expect(reachedTrustDemo).toBe(true);

    // Press Enter to open the Trust Demo contract
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/.*\/results\/synthetic_06_conflicting_clauses_materials/);
    await page.waitForLoadState('networkidle');

    // Ensure document is loaded and citation mark is mounted before keyboard interaction
    await expect(page.locator('mark[role="mark"]')).toBeVisible();

    // 2. Tab through the page to reach and select a contract field card using keyboard
    let reachedFieldButton = false;
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      const hasAriaPressed = await page.evaluate(() => document.activeElement?.hasAttribute('aria-pressed'));
      if (hasAriaPressed) {
        reachedFieldButton = true;
        // Press Enter to select this field card
        await page.keyboard.press('Enter');
        break;
      }
    }
    expect(reachedFieldButton).toBe(true);

    // 3. Verify that the citation highlight is active and visible
    await expect(page.locator('mark[role="mark"]')).toBeVisible();

    // 4. Navigate document viewer using keyboard controls
    const viewer = page.locator('div[role="region"][aria-label*="content"]');
    await viewer.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');

    // 5. Navigate to Evaluation page using keyboard
    // Focus the navbar Evaluation link
    const evalLink = page.getByRole('link', { name: /Evaluation Benchmark|Eval/i }).first();
    await evalLink.focus();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/.*\/eval/);
    await expect(page.getByRole('heading', { name: /Evaluation & Verification Benchmark/i })).toBeVisible();
  });
});
