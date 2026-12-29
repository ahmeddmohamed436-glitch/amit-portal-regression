// Plants one fault at a time, runs only the tests that must catch it, and restores the files.
// Usage: npm run seed-faults            Output: evidence/fault-seeding.txt
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const SMOKE = 'tests/smoke/smoke.spec.ts';
const NAV = 'tests/responsive/navigation.spec.ts';
const VISUAL = 'tests/visual/visual.spec.ts';
const A11Y = 'tests/a11y/wcag.spec.ts';
const API = 'fixtures/centresApi.ts';
const SCAN = '          const violations = await scanPage(page, testInfo);';
const beforeScan = (code) => [A11Y, SCAN, `          await page.evaluate(() => { ${code} });\n${SCAN}`];

// failing = number of tests that must fail, so a fault that is caught by too few tests is reported
const faults = [
  { id: 'S1', tag: '@smoke', grep: 'home page shows', failing: 1, what: 'Home page object opens /services instead of /',
    edits: [['pages/HomePage.ts', "path = '/'", "path = '/services'"]] },
  { id: 'S2', tag: '@smoke', grep: 'a service page shows|shows a reference', failing: 2, what: 'Wrong fee expected; confirmation box never ticked',
    edits: [[SMOKE, "'450 EGP'", "'400 EGP'"], ['pages/BookingPage.ts', '    await this.confirmCheckbox.check();\n', '']] },
  { id: 'S3', tag: '@smoke', grep: 'empty booking form|five centres', failing: 2, what: 'Form is not sent; API answers with an empty list',
    edits: [['pages/BookingPage.ts', '    await this.submitButton.click();\n', ''],
      [SMOKE, "() => centresPage.goto());", "async () => { await centresPage.page.route('**/api/centres', (r) => r.fulfill({ json: [] })); await centresPage.goto(); });"]] },
  { id: 'R1', tag: '@responsive', grep: 'desktop layout shows every', failing: 1, what: 'Viewport narrowed to 700 px in the desktop test',
    edits: [[NAV, "await test.step('Open the home page', () => homePage.goto());", "await homePage.page.setViewportSize({ width: 700, height: 800 }); await homePage.goto();"]] },
  { id: 'R2', tag: '@responsive', grep: 'phone layout hides', failing: 1, project: 'mobile-chrome', what: 'Viewport widened to 1000 px in the phone test',
    edits: [[NAV, "      await homePage.goto();\n      await expect(mainNav.menuButton).toBeVisible();\n      await expect(mainNav.menuButton).toHaveAttribute", "      await homePage.page.setViewportSize({ width: 1000, height: 800 });\n      await homePage.goto();\n      await expect(mainNav.menuButton).toBeVisible();\n      await expect(mainNav.menuButton).toHaveAttribute"]] },
  { id: 'R3', tag: '@responsive', grep: 'px wide shows', failing: 1, what: 'Breakpoint set one pixel too high (881)',
    edits: [[NAV, 'BREAKPOINT = 880', 'BREAKPOINT = 881']] },
  { id: 'R4', tag: '@responsive', grep: 'px wide shows', failing: 1, what: 'Breakpoint set one pixel too low (879)',
    edits: [[NAV, 'BREAKPOINT = 880', 'BREAKPOINT = 879']] },
  { id: 'V1', tag: '@visual', grep: '@visual', failing: 4, what: 'CSS change injected with page.addStyleTag before every snapshot',
    edits: [[VISUAL, /^( +)(await expect\(.*toHaveScreenshot)/gm, "$1await homePage.page.addStyleTag({ content: '.site-header, .hero, .centre, .load-error { background: #ffd9d9 !important; }' });\n$1$2"]] },
  { id: 'A1', tag: '@a11y', grep: '(detail|confirmation|centres) page.* has no automatic', failing: 4, what: 'Accessible name of the logo link removed with page.evaluate',
    edits: [beforeScan("document.querySelector('.brand span')!.remove();")] },
  { id: 'A2', tag: '@a11y', grep: 'has no violation other than', failing: 4, what: 'Page language removed with page.evaluate',
    edits: [beforeScan("document.documentElement.removeAttribute('lang');")] },
  { id: 'A3', tag: '@a11y', grep: '(home page|services page|booking form|with errors) has no automatic', failing: 4, what: 'The three recorded defects repaired in the page, so test.fail must flip',
    edits: [beforeScan("document.querySelectorAll('.tile-go, #confirm').forEach((e) => e.setAttribute('aria-label', 'Repaired')); document.querySelectorAll<HTMLElement>('.service-meta').forEach((e) => (e.style.color = '#505a5f'));")] },
  { id: 'A4', tag: '@a11y', grep: 'focus outline', failing: 2, what: 'Focus outline removed from the tile link and repaired on Start your booking',
    edits: [[A11Y, "    await link.focus();", "    await homePage.page.addStyleTag({ content: 'a { outline: none !important; }' });\n    await link.focus();"],
      [A11Y, "      await serviceDetailPage.startBooking.focus();", "      await serviceDetailPage.page.addStyleTag({ content: '.cta:focus-visible { outline: 3px solid #1d1d1b; }' });\n      await serviceDetailPage.startBooking.focus();"]] },
  { id: 'N1', tag: '@network', grep: '@network', failing: 4, what: 'Every mock changed: one centre instead of none, 200 instead of 500, no abort, empty list after the delay',
    edits: [[API, 'json: [] }', "json: [{ id: 'centre-01', name: 'Central Service Centre', district: 'Downtown', openingHours: 'Sun to Thu', waitMinutes: 25, status: 'open' }] }"],
      [API, "status: 500, json: { error: 'Internal Server Error' }", 'status: 200, json: []'],
      [API, "route.abort('failed')", 'route.fallback()'],
      ['tests/network/centres-states.spec.ts', 'await route.continue();', 'await route.fulfill({ json: [] });']] },
];

const strip = (s) => s.replace(/\u001b\[[0-9;]*m/g, '');
const only = process.argv[2];
const log = [];
let bad = 0;
for (const f of faults.filter((x) => !only || x.id === only)) {
  const originals = new Map();
  let out;
  try {
    for (const [file, from, to] of f.edits) {
      const text = readFileSync(file, 'utf8');
      if (!originals.has(file)) originals.set(file, text);
      const changed = text.replaceAll(from, to);
      if (changed === text) throw new Error(`${f.id}: nothing to change in ${file}`);
      writeFileSync(file, changed);
    }
    const args = ['playwright', 'test', `--project=${f.project ?? 'chromium'}`, `--grep="${f.grep}"`, '--reporter=line', `--output=test-results/seed-${f.id}`];
    const run = spawnSync('npx', args, { shell: true, encoding: 'utf8' });
    out = strip(run.stdout + run.stderr);
  } finally {
    for (const [file, text] of originals) writeFileSync(file, text);
  }
  const failed = Number(out.match(/^\s*(\d+) failed/m)?.[1] ?? 0);
  const ok = failed === f.failing;
  if (!ok) bad++;
  // One block per failing test: its title, the error line and the expected/received lines
  const blocks = out.split(/\n(?=  \d+\) \[)/).slice(1).map((b) => {
    const lines = b.split('\n').map((l) => l.trimEnd());
    const title = lines[0].trim();
    const detail = lines.slice(1).filter((l) => /^\s*(Error:|Expected|Received|Locator:|- Expected|\+ |- {2,}|\d+ pixels|Expected to fail)/.test(l)).slice(0, 9);
    return [title, ...detail].join('\n');
  });
  log.push(`=== ${f.id} ${f.tag}\nFault: ${f.what}\nRun: npx playwright test --project=${f.project ?? 'chromium'} --grep "${f.grep}"\nResult: ${failed} failed, ${f.failing} expected to fail -> ${ok ? 'CAUGHT' : 'CHECK THIS FAULT'}\n\n${blocks.join('\n\n')}\n`);
  console.log(`${f.id} ${f.tag} ${ok ? 'caught' : 'NOT AS EXPECTED'} (${failed}/${f.failing})`);
}
if (!only) writeFileSync('evidence/fault-seeding.txt', log.join('\n'));
else console.log(log.join('\n'));
process.exitCode = bad ? 1 : 0;
