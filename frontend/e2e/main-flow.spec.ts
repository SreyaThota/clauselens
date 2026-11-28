import { test, expect } from '@playwright/test';

test.describe('ClauseLens Main Flow', () => {
  test('complete end-to-end user journey: home -> contract -> quotes -> review -> evaluation', async ({ page }) => {
    // 1. Visit Home Page
    await page.goto('/');
    await expect(page).toHaveTitle(/ClauseLens/);

    // Verify key metrics on home page
    await expect(page.getByText('86.8%')).toBeVisible();
    await expect(page.getByText('100%')).toBeVisible();
    await expect(page.getByText('16.7%')).toBeVisible();

    // Verify contract list is populated (18 contracts)
    const contractCards = page.locator('.grid a[href*="/results/synthetic_"]');
    await expect(contractCards).toHaveCount(18);

    // 2. Select a pre-evaluated contract (Trust Demo / synthetic_06)
    const trustDemoLink = page.getByRole('link', { name: /Try the 20-second trust demo/i });
    await trustDemoLink.click();

    await expect(page).toHaveURL(/.*\/results\/synthetic_06_conflicting_clauses_materials/);

    // 3. See extracted terms and summary bar
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Verified:').first()).toBeVisible();
    await expect(page.getByText('Needs Review:').first()).toBeVisible();

    // Verify all 8 commercial terms are displayed
    const expectedTerms = [
      'Payment Terms',
      'Price Adjustment',
      'Contract Term',
      'Auto-Renewal',
      'Termination Notice',
      'Liability Cap',
      'Governing Law',
      'Volume Commitment',
    ];

    for (const term of expectedTerms) {
      await expect(page.getByRole('heading', { name: term })).toBeVisible();
    }

    // 4. Open each source quote and verify highlighting in the PDF viewer
    const fieldHeadings = ['Liability Cap', 'Termination Notice', 'Governing Law', 'Payment Terms'];
    for (const term of fieldHeadings) {
      const fieldCardBtn = page.getByRole('button', { name: new RegExp(`^${term}`, 'i') }).first();
      await fieldCardBtn.click();

      // Check that active citation is highlighted in PdfTextViewer
      await expect(page.locator('mark[role="mark"]')).toBeVisible();
    }

    // Test PDF viewer page navigation
    const prevPageBtn = page.getByRole('button', { name: 'Previous Page' });
    if (await prevPageBtn.isEnabled()) {
      await prevPageBtn.click();
      await expect(page.getByText('Page 1 of 3', { exact: true })).toBeVisible();

      const nextPageBtn = page.getByRole('button', { name: 'Next Page' });
      await nextPageBtn.click();
      await expect(page.getByText('Page 2 of 3', { exact: true })).toBeVisible();
    }

    // 5. Test Human Review action on the "Needs Review" field (Liability Cap)
    const approveBtn = page.getByRole('button', { name: /Approve Liability Cap/i });
    if (await approveBtn.isVisible()) {
      await approveBtn.click();
      // After approving, field status badge becomes Verified
      const liabilityCard = page.locator('div.rounded-xl', { hasText: 'Liability Cap' }).first();
      await expect(liabilityCard).toContainText('Verified');
    }

    // 6. Navigate to Evaluation Page
    const evalNavLink = page.getByRole('link', { name: /Evaluation Benchmark|Eval/i }).first();
    await evalNavLink.click();

    await expect(page).toHaveURL(/.*\/eval/);
    await expect(page.getByRole('heading', { name: /Evaluation & Verification Benchmark/i })).toBeVisible();

    // Verify benchmark metrics
    await expect(page.getByText('86.8%').first()).toBeVisible();
    await expect(page.getByText('100.0%').or(page.getByText('100%')).first()).toBeVisible();
    await expect(page.getByText('44.4%').first()).toBeVisible();

    // Verify "Where it fails" section and tables
    await expect(page.getByRole('heading', { name: 'Where it fails' })).toBeVisible();
    await expect(page.getByText(/Suspicious Not-Found Rule/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /Baseline vs\. LLM Pipeline Comparison/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Detailed Field Performance Breakdown/i })).toBeVisible();
  });
});
