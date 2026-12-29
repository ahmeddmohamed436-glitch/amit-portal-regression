import AxeBuilder from '@axe-core/playwright';
import type { Page, TestInfo } from '@playwright/test';

export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export type ViolationSummary = { rule: string; line: string };

// Scans the page, attaches the full JSON to the report and returns one short line per violated rule
export async function scanPage(page: Page, testInfo: TestInfo): Promise<ViolationSummary[]> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  await testInfo.attach('axe-violations.json', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });
  // Incomplete results are not failures. They are prompts for the manual checks.
  await testInfo.attach('axe-incomplete.json', {
    body: JSON.stringify(results.incomplete, null, 2),
    contentType: 'application/json',
  });
  return results.violations.map((v) => ({
    rule: v.id,
    line: `${v.id} [${v.impact}] on ${v.nodes.length} element(s)`,
  }));
}
