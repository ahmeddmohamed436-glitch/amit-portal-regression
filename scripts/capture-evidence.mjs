// Records the keyboard walkthrough and one screenshot per finding. Output: evidence/
// Usage: npm run evidence
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { resolveBaseURL } from '../config/environments.ts';

const browser = await chromium.launch();
const context = await browser.newContext({ baseURL: resolveBaseURL(), viewport: { width: 1280, height: 720 } });
const page = await context.newPage();
const out = [];

// What has the focus now, and is there a visible outline?
const focused = () => page.evaluate(() => {
  const e = document.activeElement;
  if (!e || e === document.body) return null;
  const s = getComputedStyle(e);
  const label = e.labels?.[0]?.textContent || e.getAttribute('aria-label') || e.textContent || '';
  const name = e.matches('input, select') ? (e.labels?.[0]?.textContent ?? '') : label;
  return {
    what: `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : e.className ? '.' + e.className : ''}`,
    name: name.trim().replace(/\s+/g, ' ') || '(NO NAME)',
    focus: s.outlineStyle === 'none' ? 'NO VISIBLE OUTLINE' : `${s.outlineStyle} ${s.outlineWidth}`,
  };
});

async function walk(title) {
  out.push(`\n## ${title}`);
  for (let i = 1; i <= 40; i++) {
    await page.keyboard.press('Tab');
    const f = await focused();
    if (!f) break;
    out.push(`${String(i).padStart(2)}. ${f.name} | ${f.what} | ${f.focus}`);
  }
}

for (const [title, path] of [['Home', '/'], ['Services', '/services'], ['Service detail', '/services/passport-renewal'], ['Booking form', '/book'], ['Service centres', '/centres']]) {
  await page.goto(path, { waitUntil: 'networkidle' });
  await walk(title);
}

await page.route('**/api/centres', (r) => r.fulfill({ status: 500, json: { error: 'Internal Server Error' } }));
await page.goto('/centres');
await page.getByRole('button', { name: 'Try again' }).waitFor();
await walk('Service centres, error state');
await page.unroute('**/api/centres');

// The form, filled in and sent with the keyboard only
out.push('\n## Booking form completed with the keyboard only');
await page.goto('/book');
const tabTo = async (id) => {
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    if ((await page.evaluate(() => document.activeElement?.id)) === id) return;
  }
  throw new Error(`Tab never reached ${id}`);
};
await tabTo('service'); await page.keyboard.type('Renew a p');
await tabTo('fullName'); await page.keyboard.type('Test Citizen');
await tabTo('nationalId'); await page.keyboard.type('29001011234567');
await tabTo('email'); await page.keyboard.type('test.citizen@example.com');
await tabTo('phone');
await tabTo('timeSlot-morning'); await page.keyboard.press('Space');
await tabTo('confirm'); await page.keyboard.press('Space');
await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
await page.waitForURL('**/book/confirmation**');
out.push(`Reached: ${await page.getByRole('heading', { level: 1 }).textContent()} (${await page.getByTestId('booking-reference').textContent()})`);
await walk('Booking confirmation');

out.push('\n## Booking form with errors');
await page.goto('/book');
await page.getByRole('button', { name: 'Send request' }).press('Enter');
out.push(`Focus after sending an empty form: ${(await focused()).what}`);
await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
out.push(`Focus after Enter on the first error link: ${(await focused()).what}`);

// Skip link
await page.goto('/');
await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
out.push(`\n## Skip link\nFocus after Enter on "Skip to main content": ${(await focused()).what}`);

// Phone layout menu
await page.setViewportSize({ width: 390, height: 800 });
await page.goto('/');
out.push('\n## Menu button at 390 px');
await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
out.push(`Third Tab stop: ${(await focused()).name}`);
await page.keyboard.press('Enter');
await page.keyboard.press('Tab');
out.push(`After Enter and Tab: ${(await focused()).name}`);

out.push('\n## Sideways scrolling at 320 px');
await page.setViewportSize({ width: 320, height: 800 });
for (const path of ['/', '/services', '/services/passport-renewal', '/book', '/centres']) {
  await page.goto(path);
  out.push(`${path}: content ${await page.evaluate(() => document.documentElement.scrollWidth)} px wide`);
}
await page.setViewportSize({ width: 1280, height: 720 });

// Finding screenshots
await page.goto('/book');
await page.locator('.checkbox-field').screenshot({ path: 'evidence/A11Y-001-checkbox.png' });
const tree1 = await page.locator('.checkbox-field').ariaSnapshot();
await page.getByText('I confirm that the information').click();
out.push(`\n## A11Y-001\nAccessibility tree of the field:\n${tree1}\nTicked after a click on its text: ${await page.getByRole('checkbox').isChecked()}`);
await page.goto('/');
await page.getByRole('region', { name: 'Popular services' }).screenshot({ path: 'evidence/A11Y-002-arrow-links.png' });
out.push(`\n## A11Y-002\nAccessibility tree of the first tile:\n${await page.locator('.tile').first().ariaSnapshot()}`);
await page.goto('/services/passport-renewal');
const cta = page.getByRole('link', { name: 'Start your booking' });
const shot = async (path) => {
  const b = await cta.boundingBox();
  await page.screenshot({ path, clip: { x: b.x - 16, y: b.y - 16, width: b.width + 160, height: b.height + 32 } });
};
await shot('evidence/A11Y-003-not-focused.png');
for (let i = 0; i < 20 && !(await cta.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab');
await shot('evidence/A11Y-003-focused.png');
await page.goto('/services');
await page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Renew a passport' }) }).screenshot({ path: 'evidence/A11Y-004-grey-text.png' });
await browser.close();

writeFileSync('evidence/keyboard-walkthrough.txt', `Keyboard walkthrough, Chromium ${browser.version()}, 1280 x 720 unless stated\nEach line: accessible label text | element | focus outline\n${out.join('\n')}\n`);
console.log(out.join('\n'));
