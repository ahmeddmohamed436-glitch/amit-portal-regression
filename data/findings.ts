// Known defects of the portal. Details and evidence: a11y-findings-report.md
export type Finding = { id: string; rule: string; summary: string };

export const FINDINGS = {
  confirmCheckbox: { id: 'A11Y-001', rule: 'label', summary: 'The confirmation checkbox has no accessible name' },
  arrowLinks: { id: 'A11Y-002', rule: 'link-name', summary: 'The arrow links on the home page have no accessible name' },
  focusOutline: { id: 'A11Y-003', rule: 'manual check', summary: 'Start your booking shows no visible keyboard focus' },
  greyText: { id: 'A11Y-004', rule: 'color-contrast', summary: 'The processing time text is too light' },
} satisfies Record<string, Finding>;
