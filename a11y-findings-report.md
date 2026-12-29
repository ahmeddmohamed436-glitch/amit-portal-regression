# CivicPortal accessibility findings report

## Summary

Four accessibility defects were found in CivicPortal build 1.0.0. Fix A11Y-001 first: it is on the booking form, the page where a citizen finishes the task.

| ID | Page | Problem | Impact |
|---|---|---|---|
| A11Y-001 | Booking form | The confirmation checkbox has no name | Critical |
| A11Y-002 | Home | Three arrow links have no name | Serious |
| A11Y-003 | Service detail | "Start your booking" shows no keyboard focus | Serious (own rating) |
| A11Y-004 | Services | Processing times are too light to read easily | Serious |

axe-core found A11Y-001, 002 and 004. The keyboard check found A11Y-003, which axe does not report.

No automated violations were found at WCAG A and AA on the service detail page, the booking confirmation page, or the service centres page in its loaded and error states. This does not mean that those pages, or the portal, are accessible. See [Limitations](#limitations).

## Scope

| Item | Value |
|---|---|
| Portal | CivicPortal demo, build 1.0.0, `http://localhost:3100` |
| Date | 29 December 2026 |
| Pages and states | Home, services, service detail (passport renewal), booking form, booking form with errors, booking confirmation, service centres, service centres in its error state |
| Browsers | Playwright projects chromium, firefox, webkit, mobile-chrome (Pixel 7), mobile-safari (iPhone 13) |
| axe tags | `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` |
| Versions | Playwright 1.66.1, @axe-core/playwright 4.14.1, axe-core 4.14.1 |
| System | Windows 11 |

The same violations appeared on all five projects.

## Findings

Ordered by impact. All findings are open.

| ID | Page | axe rule id | Impact | WCAG reference | Element target | Evidence | What the user experiences | Recommended fix | Status |
|---|---|---|---|---|---|---|---|---|---|
| A11Y-001 | Booking form, `/book`, also with errors shown | `label` | Critical | 4.1.2 Name, Role, Value (A) | `#confirm` | [Screenshot](evidence/A11Y-001-checkbox.png), [accessibility tree](evidence/keyboard-walkthrough.txt) | The browser gives a screen reader only "checkbox", with no text saying what is being confirmed. The box is required, so the user must guess. A mouse or touch user who presses the text finds that the box is not ticked. | The label has `for="confirm-details"`, but the checkbox id is `confirm`. Change the label to `for="confirm"`. | Open |
| A11Y-002 | Home, `/` | `link-name` | Serious | 2.4.4 Link Purpose (A), 4.1.2 Name, Role, Value (A) | `.tile-go`, 3 elements | [Screenshot](evidence/A11Y-002-arrow-links.png), [accessibility tree](evidence/keyboard-walkthrough.txt) | Each popular service has a second link that is only an arrow. It has no text for a screen reader. Keyboard users also stop twice on every tile for the same destination. | Remove the arrow link and make the arrow a decoration inside the service name link. If it must stay, add an `aria-label` with the service name. | Open |
| A11Y-003 | Service detail, `/services/passport-renewal` | None (keyboard check) | Serious (own rating) | 2.4.7 Focus Visible (AA) | `.cta`, "Start your booking" | [Not focused](evidence/A11Y-003-not-focused.png), [focused](evidence/A11Y-003-focused.png), [tab order](evidence/keyboard-walkthrough.txt) | A keyboard user reaches the main link of the page and nothing changes on screen, so they cannot tell where they are. The two screenshots look the same. | Remove `outline: none` from `.cta` in `portal.css`. The portal's own 3 px focus outline then applies. | Open |
| A11Y-004 | Services, `/services` | `color-contrast` | Serious | 1.4.3 Contrast (Minimum) (AA) | `.service-meta`, 6 elements | [Screenshot](evidence/A11Y-004-grey-text.png) | The processing time of every service is small light grey text (`#8a8a8a`, 14 px). People with low vision, or anyone in bright light, may not be able to read it. | Contrast is 3.45:1 and must be at least 4.5:1. Use `#505a5f`, which the portal already uses for hints (about 7:1). | Open |

### Reproduce a finding

Start the portal, then run the scans on one browser:

```bash
npx playwright test --grep @a11y --project=chromium
npx playwright show-report
```

The tests for these findings are marked `test.fail` and carry the finding ID. Open one in the report to see the full violations in `axe-violations.json`. When a defect is fixed, its test reports "Expected to fail, but passed", and the mark must be removed.

## Manual checks

These checks cover what axe cannot decide. `npm run evidence` steps through each page in Chromium with real key presses and records every stop, its label text and its focus outline in [keyboard-walkthrough.txt](evidence/keyboard-walkthrough.txt). The record and the screenshots were then read through page by page.

| Check | Result |
|---|---|
| Tab order | Follows the visual order on every scanned page. No keyboard trap was found. |
| Visible focus | Every stop shows a 3 px outline except "Start your booking" (A11Y-003). |
| Booking form without a mouse | Can be completed and sent. The confirmation page and its reference appeared. |
| Errors on the booking form | After sending an empty form, focus moves to the error summary. Its first link moves focus to the Service field. |
| Skip link | First stop on every page. It moves focus to the main content. |
| Menu button at 390 px | Opens with Enter, and the next Tab reaches the Home link. |
| Labels | Clear and matching the visible text, except the confirmation checkbox (A11Y-001) and the arrow links (A11Y-002). |
| Alternative text | The pages have no `img` elements. The logo emblem is hidden from screen readers and sits next to the text "CivicPortal". The arrow icons are covered by A11Y-002. |
| Text on the green banner | axe could not decide because of the gradient. White text has at least 5.3:1 against the lightest green, `#127a50`, so it passes 4.5:1. |
| Narrow screen | At 320 px, home, services, service detail, booking form and service centres do not scroll sideways. |

## Limitations

- Automated checks find only part of the possible accessibility problems. This report does not claim that the portal is accessible.
- No screen reader was used. Statements about screen readers come from the browser's accessibility tree.
- The keyboard checks were done in Chromium only.
- The phones are emulated, and Playwright's WebKit is close to Safari but is not Safari.
- One service page was scanned. The other service pages use the same template.
- The error state was produced with a mocked response. It shows how the page reacts, not how the real server fails.
- The portal is a local training demo. The results say nothing about a real government service.
