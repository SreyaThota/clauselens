import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('WCAG 2.1 AA Accessibility Checks', () => {
  test('Home page has zero serious or critical accessibility violations', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    const seriousOrCritical = accessibilityScanResults.violations.filter((v) =>
      ['serious', 'critical'].includes(v.impact || '')
    );

    if (seriousOrCritical.length > 0) {
      console.error('Home Page A11y Violations:', JSON.stringify(seriousOrCritical, null, 2));
    }

    expect(seriousOrCritical).toEqual([]);
  });

  test('Results / Trust Demo page has zero serious or critical accessibility violations', async ({ page }) => {
    await page.goto('/results/synthetic_06_conflicting_clauses_materials');
    await page.waitForLoadState('networkidle');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    const seriousOrCritical = accessibilityScanResults.violations.filter((v) =>
      ['serious', 'critical'].includes(v.impact || '')
    );

    if (seriousOrCritical.length > 0) {
      console.error('Results Page A11y Violations:', JSON.stringify(seriousOrCritical, null, 2));
    }

    expect(seriousOrCritical).toEqual([]);
  });

  test('Evaluation page has zero serious or critical accessibility violations', async ({ page }) => {
    await page.goto('/eval');
    await page.waitForLoadState('networkidle');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    const seriousOrCritical = accessibilityScanResults.violations.filter((v) =>
      ['serious', 'critical'].includes(v.impact || '')
    );

    if (seriousOrCritical.length > 0) {
      console.error('Eval Page A11y Violations:', JSON.stringify(seriousOrCritical, null, 2));
    }

    expect(seriousOrCritical).toEqual([]);
  });

  test('Source quotes and highlights provide screen reader support and do not rely on color alone', async ({ page }) => {
    await page.goto('/results/synthetic_06_conflicting_clauses_materials');
    await page.waitForLoadState('networkidle');

    // 1. Verify highlight mark elements have accessible role and label
    const highlight = page.locator('mark[role="mark"]').first();
    await expect(highlight).toBeVisible();
    await expect(highlight).toHaveAttribute('aria-label', /Highlighted source citation/i);

    // 2. Verify screen reader text exists inside the highlight
    const srOnlyStart = highlight.locator('span.sr-only').first();
    await expect(srOnlyStart).toHaveText(/\[Start of highlighted citation/i);

    // 3. Verify status badges include explicit screen-reader text
    const statusSrOnly = page.locator('span.sr-only').filter({ hasText: 'Status:' });
    expect(await statusSrOnly.count()).toBeGreaterThan(0);

    // 4. Verify all interactive buttons have accessible names
    const allButtons = page.getByRole('button');
    const buttonCount = await allButtons.count();
    for (let i = 0; i < buttonCount; i++) {
      const btn = allButtons.nth(i);
      const name = await btn.getAttribute('aria-label') || await btn.innerText();
      expect(name.trim().length).toBeGreaterThan(0);
    }
  });
});

