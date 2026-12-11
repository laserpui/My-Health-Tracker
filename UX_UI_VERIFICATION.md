# UX/UI verification — 11 December 2026

## Changes

- Retained the mint, cream and rose palette with purple actions. Improved contrast, spacing, card hierarchy and consistent controls.
- Reflowed all seven navigation destinations for mobile and tablet; desktop retains a sidebar.
- Grouped measurement fields, widened form controls and mobile save actions, and kept reading triplets together.
- Added password visibility control, current-page browser titles and scroll reset when changing pages.
- Completed roving tabindex on the existing measurement tabs; retained their original arrow/Home/End handlers.
- Constrained chart tooltips after viewport resize or rotation, and simplified glucose cards on narrow screens.
- Updated Apps Script HTML partials while retaining the exact asset markers required by the existing doGet implementation.
- Versioned Pages CSS/JS URLs to pick up the release. Backend, API transport, validation, calculations, schema and data were unchanged.

## Browser verification

Chrome 158, automated headless checks plus screenshot inspection:

- All seven pages at 320, 360, 390, 600, 768, 1024 and 1440 px: no page-level horizontal overflow; all navigation targets at least 44 × 44 px.
- Correct/wrong password, visibility toggle, navigation and Dashboard metric selection, dates, comparison and keyboard chart interaction.
- History search, escaped notes, edit, delete confirmation and cancellation.
- Weight create/BMI form, Quick Record completion and explicit settings save using the existing API actions.
- CSV and XLSX downloads; independently opened ZIP and parsed all eight XLSX XML parts.
- Print CSS, reduced motion, empty data, blank target defaults and refresh failure with cached data.
- Tooltip remains within a 320 px viewport after shrinking from 1440 px while focused.
- JavaScript syntax, no browser runtime errors, identical backend copies and synchronized app/style partials.

All create/update/delete/saveSettings checks used an intercepted mock backend. Real health records were not created, edited or deleted. These checks do not certify production write latency or concurrency. Responsive checks use browser viewports, not physical iOS/Android devices.

## Production verification

The existing GitHub Pages URL successfully accepted the current password and loaded the real Dashboard through the existing Apps Script POST API before release. Release f7afc5b: Pages workflow 48701083496 completed successfully. The deployed CSS/JS matched the tested source exactly. Production sign-in, real Sheets loading, all seven pages at 390/768/1440 px, refresh and opening/cancelling a delete dialog passed. No JavaScript runtime errors were observed. A browser request guard permitted only list actions during production verification; no real write actions were issued.
