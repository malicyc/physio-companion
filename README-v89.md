# Physio Companion V89 — Mobile clinical workflow

V89 is a focused mobile usability release built on the V88 package. It does not repeat clinical protocol audits or modify clinical data.

## Changes
- Sticky compact header and tab navigation on narrow screens.
- Safe-area-aware spacing for iPhone devices.
- 44px minimum touch targets for navigation and primary controls.
- 16px form-control text on mobile to avoid iOS Safari automatic input zoom.
- Single-column patient and clinical cards on small screens.
- Full-height mobile clinical detail dialog with a persistent close control.
- Improved goal/session layout and smaller-device breakpoints.
- Reduced hover-only styling on touch devices.

## Preserved
- Existing V88 application logic, patient/session workflows, report generation, source catalog and clinical data are carried forward unchanged.

## Validation
- CSS media-query and key selector checks: passed.
- HTML references to stylesheet and scripts: preserved.
- Clinical data file byte-for-byte compared with V88: unchanged.
- No claim of real-device Safari/VoiceOver testing; that requires testing on an actual iPhone.
