# Physio Companion V90 — Patient archive and final integration

V90 adds practical patient-list management without repeating clinical protocol audits.

## New in V90
- Filter the patient list to active records, archived records, or all records.
- Search patient records by pseudonymous code, diagnosis, or primary goal.
- Archive a completed/inactive file after a confirmation prompt.
- Restore an archived file to the active list.
- Archiving preserves the full patient record and all session history. It only adds/removes the `archivedAt` marker.
- Permanent deletion remains a separate action with its own confirmation.
- The patient list displays active and archived counts and responds to mobile screen widths.

## Preserved
- Clinical data file `data.js` is carried forward unchanged from V89.
- Existing patient assessment, goals, session create/edit/delete, clinical report/print, and JSON backup/restore workflows remain in place.
- Existing local-only storage model remains unchanged.

## Validation
- `node --check app.js` — passed.
- `node --check data.js` — passed.
- `node validate-data.js` — passed: 70 orthopedic modules, 262 rehab phases, 211 clinical crosswalks, 31 anatomy profiles, 60 exercise groups, 298 exercise entries, 242 exercise detail cards, 227 source records, and safety/measurement records.
- `node validate-v88.js` — passed: 9/9 existing report checks.
- `node validate-v90.js` — passed: 13/13 archive/search/integration checks.
- Source audit scripts executed successfully.

## Important limitations
- These are code/static checks, not real iPhone Safari, touch, or VoiceOver tests.
- Patient data is stored only in this browser's localStorage. It is not encrypted, synced, or uploaded. Do not enter identifying or real patient information. This prototype is not a compliant electronic health record system.
- Archiving is a visibility/status workflow, not a secure retention or deletion policy.
