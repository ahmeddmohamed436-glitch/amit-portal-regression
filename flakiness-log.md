# Flakiness log

No test was flaky in the recorded run.

## Repeated parallel run

| Item | Result |
|---|---|
| Date | 29 December 2026 |
| Command | `npx playwright test --repeat-each=5 --workers=4 --retries=2 --fail-on-flaky-tests` |
| Portal | Build 1.0.0, started with a clean `docker compose up -d`; suite installed with `npm ci` in a fresh clone |
| Passed | 730 |
| Failed | 0 |
| Flaky | 0 |
| Skipped | 45 (9 skips in each of 5 repeats) |
| Duration | 4.0 minutes |
| Output | [evidence/stability-run.txt](evidence/stability-run.txt) |

## Problems found during development

Neither of these was a flaky test.

### Firefox did not start

| Item | Detail |
|---|---|
| Symptom | Every Firefox test failed in the same way. |
| Evidence | `browserType.launch: spawn UNKNOWN`. The Windows event log said that the `mozglue` component of `firefox.exe` could not be found. |
| Root cause | The browsers were in an app-private copy of `AppData\Local`, which Windows itself could not see. |
| Fix | Moved the browsers to a normal folder and set `PLAYWRIGHT_BROWSERS_PATH`. No test was changed. |
| Verification | All Firefox tests pass in the repeated run above. |

### Visual tests missed a colour change

| Item | Detail |
|---|---|
| Symptom | Fault V1 (pale pink background) failed 1 visual test instead of 4. |
| Evidence | The white areas that turned pale pink were not counted as different. |
| Root cause | Playwright's default colour `threshold` of 0.2 is too loose for pale colours. |
| Fix | Set `threshold: 0.1` in `playwright.config.ts`. The baselines were not changed. |
| Verification | Fault V1 now fails all 4 visual tests, and they pass without the fault. |

## How the suite avoids flaky tests

- The slow-answer test holds the request until the loading message has been seen, so it needs no fixed waiting time.
- Mocks are registered before the page opens.
- Today's date is masked in every full-page snapshot.
- The portal saves nothing, so parallel tests cannot affect each other.
