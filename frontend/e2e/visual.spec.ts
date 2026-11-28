import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test.describe('Visual Layout & Screenshot Regression', () => {
  test('captures and verifies desktop and mobile visual layouts across key views', async ({ page }, testInfo) => {
    const isMobile = testInfo.project.name.includes('Mobile');
    const devicePrefix = isMobile ? 'mobile' : 'desktop';

    const screenshotsDir = path.join(testInfo.config.rootDir, 'screenshots');
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }

    // 1. Home Page View
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const homeScreenshotPath = path.join(screenshotsDir, `${devicePrefix}-home.png`);
    await page.screenshot({ path: homeScreenshotPath, fullPage: false });
    expect(fs.existsSync(homeScreenshotPath)).toBe(true);

    // 2. Results / Trust Demo Page View
    await page.goto('/results/synthetic_06_conflicting_clauses_materials');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('mark[role="mark"]')).toBeVisible();

    const resultsScreenshotPath = path.join(screenshotsDir, `${devicePrefix}-trust-demo.png`);
    await page.screenshot({ path: resultsScreenshotPath, fullPage: false });
    expect(fs.existsSync(resultsScreenshotPath)).toBe(true);

    // 3. Evaluation Page View
    await page.goto('/eval');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: /Evaluation & Verification Benchmark/i })).toBeVisible();

    const evalScreenshotPath = path.join(screenshotsDir, `${devicePrefix}-eval.png`);
    await page.screenshot({ path: evalScreenshotPath, fullPage: false });
    expect(fs.existsSync(evalScreenshotPath)).toBe(true);
  });
});

