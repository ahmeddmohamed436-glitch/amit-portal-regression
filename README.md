# amit-portal-regression

Playwright and TypeScript regression suite for CivicPortal, the AMIT government-services portal demo. It checks the key pages on five browser and device projects, their layout, their appearance, WCAG A and AA rules, and how the data page handles empty, failed and slow answers.

- Accessibility defects: [a11y-findings-report.md](a11y-findings-report.md)
- Stability results: [flakiness-log.md](flakiness-log.md)
- Notes from exploring the portal: [notes/exploration.md](notes/exploration.md)

## Run it

You need Docker with Docker Compose, Node.js 20 or later, and Git.

**1. Start the portal.** Download the [AMIT practice applications](https://downloads.practice.amit-learning.com/amit-practice-apps.zip), unzip them, and run this in the `amit-practice-apps` folder:

```bash
docker compose up -d
docker compose ps
```

The `portal` service must be healthy on port 3100. Run `docker compose down` when you finish.

**2. Install and run the suite** in this folder:

```bash
npm ci
npx playwright install
npx playwright test
```

On Linux, use `npx playwright install --with-deps`. If you are not on Windows, read [Visual baselines](#visual-baselines) first.

**3. Open the report:**

```bash
npx playwright show-report
```

### One tag or one project

| Tag | What it covers | Command |
|---|---|---|
| `@smoke` | The most important page of each kind, 5 tests | `npx playwright test --grep @smoke` |
| `@responsive` | Desktop and mobile navigation, 879 px and 880 px | `npx playwright test --grep @responsive` |
| `@visual` | Three full pages and the site header | `npx playwright test --grep @visual` |
| `@a11y` | axe scans of eight pages and states, visible focus | `npx playwright test --grep @a11y` |
| `@network` | Empty, status 500, lost connection and slow answers | `npx playwright test --grep @network` |

Projects: `chromium`, `firefox`, `webkit`, `mobile-chrome` (Pixel 7) and `mobile-safari` (iPhone 13). Example: `npx playwright test --project=mobile-safari`.

Full stability run:

```bash
npx playwright test --repeat-each=5 --workers=4 --retries=2 --fail-on-flaky-tests
```

### Environment

`TEST_ENV` selects the address of the portal. The addresses are in `config/environments.ts`.

| Value | Address |
|---|---|
| `local` (default) | `http://localhost:3100` |
| `loopback` | `http://127.0.0.1:3100` |

Any other value stops the run with a message that lists the valid names.

```bash
# macOS and Linux
TEST_ENV=loopback npx playwright test --grep @smoke
```

```powershell
# Windows PowerShell
$env:TEST_ENV='loopback'; npx playwright test --grep @smoke
```

## Page inventory and test plan

| Page or state | Path | Why it matters | Tags | Findings |
|---|---|---|---|---|
| Home | `/` | Entry point to every service | smoke, responsive, visual, a11y | A11Y-002 |
| Services | `/services` | Full list of services | a11y | A11Y-004 |
| Service detail | `/services/passport-renewal` | Shows the fee and starts a booking | smoke, a11y | A11Y-003 |
| Booking form | `/book` | The form a citizen must complete | smoke, a11y | A11Y-001 |
| Booking form with errors | `/book`, sent empty | People must be able to correct mistakes | smoke, a11y | A11Y-001 |
| Booking confirmation | `/book/confirmation` | Gives the reference number | smoke, a11y | None |
| Service centres | `/centres` | Loads its data from `GET /api/centres` | smoke, visual, a11y, network | None |
| Service centres, error state | `/centres`, request fails | People need a way to recover | visual, a11y, network | None |
| Service centres, empty and loading states | `/centres`, mocked or delayed | No blank page while waiting or without data | network | None |

- **Layout breakpoint:** 880 px. Source: `@media (min-width: 880px)` in the portal's `public/css/portal.css`, also stated in its README.
- **Login:** the portal has no login, so there is no setup project and no saved session. `playwright/.auth/` is in `.gitignore` as a safeguard.
- **Test data:** the booking form saves nothing, so there is nothing to clean up and Faker is not needed. The form is filled with fixed, invented data from `data/booking.ts`.

## Structure

| Folder | Content |
|---|---|
| `pages/`, `components/` | Page Objects and the navigation component: locators and actions, no assertions |
| `fixtures/` | The fixture that hands the Page Objects to the tests, the axe scan and the API mocks |
| `tests/` | One folder per tag |
| `data/`, `config/` | Expected values, finding IDs and environments |
| `snapshots/` | Visual baselines per project and operating system |
| `scripts/` | Fault seeding and evidence capture |
| `evidence/` | Results of the recorded runs |

## Skipped and expected-to-fail tests

| Tests | Mark | Reason |
|---|---|---|
| Desktop navigation, on the two phone projects | `test.skip` | Desktop layout only. The Menu button test covers phones. |
| Menu button, on the three desktop projects | `test.skip` | Phone layout only. The full navigation test covers desktop. |
| 879 px and 880 px pair, on the two phone projects | `test.skip` | The pair runs on three desktop engines. Phones keep their real width. |
| Scan of the booking form, with and without errors | `test.fail` | A11Y-001 |
| Scan of the home page | `test.fail` | A11Y-002 |
| Focus outline of "Start your booking" | `test.fail` | A11Y-003 |
| Scan of the services page | `test.fail` | A11Y-004 |

`test.fail` accepts any failure, so each of these scans has a second test that passes only if the recorded rule is the only one violated. A new defect on the same page is therefore still caught.

## Visual baselines

- The baselines were made on Windows 11 with Playwright 1.66.1, for all five projects. Each image was looked at before it was committed.
- Today's date in the top bar is masked. It is the only dynamic content.
- The tolerance is set once, in `playwright.config.ts`. `maxDiffPixelRatio: 0.01` allows small differences in text smoothing. `threshold: 0.1` is stricter than Playwright's default of 0.2, because the default missed a white panel that turned pale pink (fault V1).

Fonts differ between systems, so there are no baselines for macOS or Linux. On those systems the first `@visual` run writes them and fails. Look at the new images in `snapshots/`, then run again.

To accept an intended design change, look at the diff in the report first, then update only the affected test:

```bash
npx playwright test --grep "home page looks like" --update-snapshots
```

## Fault seeding

`npm run seed-faults` plants each fault below, runs the tests that must catch it, and restores the files. All 13 faults were caught. The full messages are in [evidence/fault-seeding.txt](evidence/fault-seeding.txt).

| Fault | Tag | What was changed | Failing tests | Message | Removed, suite green |
|---|---|---|---|---|---|
| S1 | `@smoke` | Home page object opens `/services` | Home page heading | Expected "Government services, in one place", received "Services" | Yes |
| S2 | `@smoke` | Wrong fee expected; confirmation box not ticked | Service page fee; booking reference | Expected "400 EGP", received "450 EGP"; "Appointment request received" not found | Yes |
| S3 | `@smoke` | Form not sent; API returns an empty list | Missing answers; five centres | Alert not found; five centre names missing | Yes |
| R1 | `@responsive` | Viewport narrowed to 700 px | Desktop navigation | Home link: expected visible, received hidden | Yes |
| R2 | `@responsive` | Viewport widened to 1000 px | Phone navigation | Menu button: expected visible, received hidden | Yes |
| R3 | `@responsive` | Breakpoint set to 881 | Mobile side of the pair | Menu button: expected visible, received hidden | Yes |
| R4 | `@responsive` | Breakpoint set to 879 | Desktop side of the pair | Menu button: expected hidden, received visible | Yes |
| V1 | `@visual` | Pale pink background added with `page.addStyleTag` | All 4 visual tests | 16% to 74% of all pixels are different | Yes |
| A1 | `@a11y` | Name of the logo link removed with `page.evaluate` | Scans of the 4 clean pages | `link-name [serious] on 1 element(s)` | Yes |
| A2 | `@a11y` | Page language removed | The 4 "no violation other than" tests | `html-has-lang` reported in addition | Yes |
| A3 | `@a11y` | Recorded axe defects repaired | The 4 `test.fail` scans | Expected to fail, but passed | Yes |
| A4 | `@a11y` | Focus outline removed from one link, repaired on another | Both focus tests | Expected "solid", received "none"; Expected to fail, but passed | Yes |
| N1 | `@network` | Every mock changed | All 4 network tests | Alert not found; empty message hidden; centre names missing | Yes |

![Visual diff of fault V1](evidence/visual-diff-fault-V1.png)

The HTML report of that failing run is in [evidence/html-report-failing-run-V1.png](evidence/html-report-failing-run-V1.png).

## Final repeated run

| Item | Result |
|---|---|
| Command | `npx playwright test --repeat-each=5 --workers=4 --retries=2 --fail-on-flaky-tests` |
| Date | 29 December 2026 |
| Portal | Build 1.0.0, started with a clean `docker compose up -d`; suite installed with `npm ci` in a fresh clone |
| Passed | 730 |
| Failed | 0 |
| Flaky | 0 |
| Skipped | 45, for the reasons listed above |

The passed total includes the tests marked `test.fail`, which failed as expected. Terminal output: [evidence/stability-run.txt](evidence/stability-run.txt).

![HTML report of the repeated run](evidence/html-report.png)

## AI usage

An AI assistant (Claude Code) wrote most of the code, tests and documents in this repository and ran the recorded checks. The checks that back its work are the seeded faults, the repeated parallel run and the evidence folder.

## Versions

| Tool | Version |
|---|---|
| Operating system | Windows 11 |
| Node.js | 26.15.1 |
| @playwright/test | 1.66.1 |
| @axe-core/playwright | 4.14.1 |
| TypeScript | 7.1.2 |

Mocked responses show how the page reacts. They do not show that the real API is correct. The portal is a training demo, not a real government service.
