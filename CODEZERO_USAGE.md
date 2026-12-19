## Activity 1 – MERN Project Initialization and Debugging

**Tool:** CodeZero by Frigga Cloud Labs

**Task:** Initialize the BillAudit MERN project with a maintainable frontend and backend structure.

**How CodeZero helped:**
- Reviewed the proposed project architecture.
- Created the React and Express project foundation.
- Configured backend dependencies, environment templates and the health API.
- Identified the incorrect location of the backend package.json during initialization.
- Recovered the initialization process using the correct server directory.

**Independent contribution and verification:**
- Configured the GitHub repository and verified repository indexing.
- Reviewed and approved the implementation and recovery plans.
- Independently executed the frontend production build and backend syntax check.
- Started both servers and manually verified the frontend landing page and backend health API in the browser.

**Outcome:** Successfully initialized the MERN project foundation. Both servers are running locally, and the initial build and health checks passed.

**Pending at the end of Phase 1:** MongoDB connectivity, frontend-to-backend integration and business functionality testing. MongoDB connectivity was later addressed in Activity 2.

## Activity 2 – MongoDB Integration and Database Verification

**Assistance provided:** Integrated database connection into API startup, added database-aware health reporting and graceful shutdown, created a billaudit-scoped CRUD verification script, and updated the README instructions.

**CodeZero contribution:** Integrated database connection into API startup, added database-aware health reporting and graceful shutdown, created a billaudit-scoped CRUD verification script, and updated the README instructions.

**CodeZero verification:** Backend JavaScript syntax checks and `npm run check` passed. CodeZero attempted `npm run db:verify` twice: the first attempt failed in the URI parser before connecting, and the second failed during database connection with a sanitized error. No CRUD operations ran during those attempts. The exact underlying connection failure was not established.

**Independent investigation and verification:** The user independently checked Atlas IP access and database-user permissions, then corrected the local connection string, including `authSource=admin`. The user reports that `npm run db:verify` then succeeded with these results: MongoDB connected; database connection verified; health endpoint verified; test document insert, retrieval, update, and deletion verified; verification connection closed.

**Limitations:** The exact root cause of the initial connection failure was not confirmed. This record reflects the user's report of independent verification; CodeZero did not rerun the database check. No credentials or connection-string values are recorded. Frontend-to-backend integration and business functionality remain pending.

## Activity 3 – Vendor and Invoice Core Backend

**CodeZero contribution:** Added Mongoose vendor/invoice schemas and duplicate-per-vendor invoice indexing; integer-scaled BigInt calculations with half-up cent rounding; validation, CRUD services/controllers/routes, safe response serialization and centralized error handling; Node built-in unit and database integration tests; and API/calculation/testing documentation.

**Commands actually run and outcomes:**

- `npm test` initially failed in three billing-calculation cases because decimal-place counts were confused with scale factors. The parser calls were corrected; the final run passed all 5 unit tests (5 passed, 0 failed).
- The approved `node --check` loop over `server/src` and `server/tests` completed successfully for all JavaScript files.
- `npm run check` passed.
- `npm run test:integration` passed both tests (2 passed, 0 failed): connected to MongoDB, verified the health response, exercised vendor and invoice API operations including duplicate prevention and validation, and completed the test cleanup/connection lifecycle. The test process used its UUID-prefixed records and reported no failures.
- The integration run initially emitted Mongoose deprecation warnings for the `new` option. The services were changed to `returnDocument: 'after'`; the final integration run passed without those warnings.
- The approved ignore-rule command passed: root/server/client `.env` paths are ignored and `server/.env.example` is not ignored.

**Observed limitations:** Integration tests require MongoDB Atlas and create temporary records in the configured `billaudit` database; do not use them against production. The API has no authentication or per-user authorization. This activity did not implement frontend vendor/invoice screens, multi-currency or tax-law validation, or discrepancy detection.

**CodeZero-executed checks:** Backend syntax checks passed, `npm run check` passed, 5 unit tests passed, 2 API integration tests passed, and the environment ignore check passed. The initial unit run exposed a decimal scaling bug which was corrected; the initial integration run showed Mongoose deprecation warnings which were also corrected. See the outcomes above.

**Independent developer verification (reported by the developer):**

- `npm run check --prefix server` — passed.
- `npm test --prefix server` — 5 unit tests passed, 0 failures.
- `npm run test:integration --prefix server` — 2 integration tests passed, 0 failures.
- `git check-ignore server/.env` — confirmed that the local credentials file is excluded from Git.
- Using PowerShell `Invoke-RestMethod`, the developer verified that health returned application status `ok` and database status `connected`; vendor and invoice creation succeeded; duplicate invoice creation returned HTTP 409; deleting a vendor referenced by an invoice returned HTTP 409; and deleting the test invoice and vendor succeeded. Subsequent vendor and invoice list requests returned empty arrays, confirming cleanup.
- For the test invoice (quantity 2, unit price 1000.00, 10% discount, 18% tax; declared grand total 2250.00), the developer independently calculated gross 2000.00, discount 200.00, taxable amount 1800.00, tax 324.00, and expected total 2124.00. The API returned those calculated values while preserving the declared 2250.00. The developer identified the 126.00 difference as potential overbilling. Audit status remained `pending`; no discrepancy finding or automated resolution was produced because those are Phase 4 features.

**Independent troubleshooting:** A new backend startup reported port 5000 already occupied. The developer did not terminate the existing process or change configuration. They checked the already-running BillAudit backend's health, vendor, and invoice endpoints and confirmed those were functional. The exact cause of the earlier MongoDB connection failure remains unconfirmed; the developer had checked Atlas IP access and user permissions and corrected the local connection string to include `authSource=admin`.

**Attribution and current status:** These independent commands and manual API results were performed and reported by the developer, not by CodeZero. The CodeZero and independent outcomes above are recorded separately. Automated discrepancy detection, review/resolution workflow, authentication, and frontend vendor/invoice functionality remain unimplemented. Phase 3 is ready for developer review and Git commit; no commit or push was performed by CodeZero.

## Activity 4 – Intelligent Discrepancy Detection

**CodeZero-assisted implementation:** Added a deterministic discrepancy service using the existing BigInt monetary utilities, an invoice audit snapshot schema with compatible pending defaults, automatic audits on invoice create/update, explicit audit/re-audit and resolution APIs, audit-status filtering, potential duplicate-line warnings, and an aggregate audit summary API. Declared amounts remain separate and unchanged. Documentation now describes the mismatch codes, zero-cent tolerance, classifications, resolution semantics, exposure summary, example and limitations.

**Debugging and corrections:** The first discrepancy unit-test run failed because a test assertion used JavaScript `Number` to add monetary discrepancies. The test was corrected to sum integer cents with `BigInt`, and the rerun passed. Resolution invalidation on edits uses explicit MongoDB `$unset` for old resolution fields.

**CodeZero-executed verification results:**

- `npm test` — 12 passed, 0 failed.
- JavaScript syntax check over `server/src` and `server/tests` — passed.
- `npm run check` — passed.
- `npm run test:integration` — 2 passed, 0 failed; Atlas connected, health and vendor/invoice/audit workflows passed, and the test-managed records were cleaned up.
- Environment ignore verification — passed; root/server/client `.env` paths are ignored and `server/.env.example` remains trackable.

The unit coverage includes matched billing, the 126.00 overbilling example, underbilling, each component mismatch, simultaneous mismatches, component mismatch with a matching grand total, duplicate-line warnings, one-cent mismatches and integer-cent exposure accounting. Integration coverage includes automatic audit on create, status filtering, audit retrieval, re-audit, invalid and valid resolution, preserved findings, update audit recalculation/resolution invalidation, summary counts/exposure and Phase 3 API behavior.

**Independent developer verification:** Pending. The results above are from CodeZero-run commands. No independent Phase 4 verification has been reported.

**Known limitations:** This is a deterministic arithmetic review aid, not fraud detection or legal/tax validation. Duplicate line candidates may be legitimate. There is no authentication or per-user authorization, frontend dashboard, multi-currency support or payment blocking. Existing invoices without audit snapshots remain pending until audited or edited. No dependency was added, and no credentials were printed or recorded.

## Activity 5 – Phase 4 Discrepancy Detection Engine

**CodeZero-assisted work:** Inspected the existing invoice/vendor schemas, billing service and BigInt money helpers, invoice API, validators, middleware, tests and documentation. Added the audit snapshot schema and status lifecycle, exact-cent mismatch detection with explanations/classification, duplicate line-item warnings, automatic auditing on invoice create/update, explicit audit/re-audit and resolution endpoints, audit-status filtering, and a summary API for counts and money exposure.

**Architectural decisions:** Reused the existing calculation/money utilities, kept declared invoice amounts unchanged, and compared values in integer cents with zero-cent tolerance. Grand-total difference is declared minus expected and is the sole basis for over/underbilling exposure. Component discrepancy values are not added together. Duplicate line matches are warnings for human review, never automatic deletion. Existing Phase 3 records remain readable with their pending status and no audit snapshot; no migration or collection drop was performed.

**Debugging and corrections:** The first new unit-test run failed because the no-double-counting assertion used floating-point `Number` to add currency amounts. The test assertion was corrected to add integer cents using `BigInt`, and the final suite passed. Invoice list filters were also made to reject unsupported and repeated query parameters. Invoice edits explicitly unset previous resolution fields.

**CodeZero-run commands and actual outcomes:**

- `Push-Location 'D:\BillAudit\server'; try { npm test; if ($LASTEXITCODE -ne 0) { throw 'Unit tests failed' } } finally { Pop-Location }` — passed, 12 tests, 0 failures.
- `Get-ChildItem 'D:\BillAudit\server\src','D:\BillAudit\server\tests' -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE -ne 0) { throw ('Syntax check failed: ' + $_.FullName) } }` — passed for all backend source and test JavaScript files.
- `Push-Location 'D:\BillAudit\server'; try { npm run check; if ($LASTEXITCODE -ne 0) { throw 'Backend syntax check failed' } } finally { Pop-Location }` — passed.
- `Push-Location 'D:\BillAudit\server'; try { npm run test:integration; if ($LASTEXITCODE -ne 0) { throw 'API integration tests failed' } } finally { Pop-Location }` — passed, 2 tests, 0 failures. MongoDB connected; health and vendor/invoice/audit workflows passed; integration fixtures were cleaned up and the temporary connection closed.
- The approved ignore-rule check passed: root/server/client `.env` paths are ignored and `server/.env.example` is trackable.

Unit coverage includes the matched case, the 126.00 overbilling example, underbilling, all component mismatch codes, multiple mismatches, component mismatch with matching grand total, duplicate-line warning, one-cent mismatch, and exact-cents exposure accounting. Integration coverage includes automatic audit on create/update, manual audit, retrieval, resolution and retained findings, re-audit, audit-status filtering and validation, summary counts/exposure, health, and existing vendor/invoice CRUD behavior.

**Independent developer verification:** Pending. The results in this activity are from CodeZero-run commands; no independent Phase 4 verification has been reported.

**Limitations:** Arithmetic discrepancies are not proof of fraud, contractual violation, or incorrect tax treatment. Duplicate lines can be legitimate. The API has no authentication or per-user authorization; frontend/dashboard work, multi-currency support, payment blocking and Phase 5 work were not included. No credentials were accessed or recorded, and no commit or push was performed.

## Activity 6 – Independent Phase 4 Developer Verification

**Attribution:** The checks and live API results below were performed and reported independently by the developer. They were not run by CodeZero and do not imply a complete independent source-code review.

**Git and environment:** The developer confirmed the Phase 4 feature branch and that `server/.env` is ignored and untracked. No database values or record IDs are included here.

**Independent automated checks reported:**

- `npm run check --prefix server` — passed.
- `npm test --prefix server` — 12 passed, 0 failed, 0 skipped.
- `npm run test:integration --prefix server` — 2 passed, 0 failed, 0 skipped.
- MongoDB Atlas connection — successful.

**Independent live API checks reported:** The health API returned application status `ok` and database status `connected`. The initial dashboard summary showed zero vendors and zero invoices. The developer created one unique synthetic vendor and invoice; invoice creation triggered an audit automatically.

**Overbilling scenario:** Quantity 2 × unit price 1000.00; discount 10%; tax 18%. Declared subtotal 2000.00, discount 200.00, tax 324.00, grand total 2250.00. The developer reports the API returned gross/subtotal 2000.00, discount 200.00, taxable amount 1800.00, tax 324.00, and expected total 2124.00. The audit was `flagged`, classified `overbilling`, with signed grand-total difference 126.00 and code `GRAND_TOTAL_MISMATCH`; its explanation was correct and declared amounts remained unchanged. The stored audit was retrieved successfully. Dashboard results showed 1 vendor, 1 invoice, 1 flagged invoice, historical potential overbilling 126.00, and outstanding flagged overbilling 126.00.

**Resolution and underbilling:** The developer resolved the flagged invoice with a note. Status became `resolved`; note and timestamp were saved; the original discrepancy and 126.00 difference remained. The dashboard then showed 0 flagged, 1 resolved, historical potential overbilling 126.00, and outstanding flagged overbilling 0.00. The same invoice was then updated with declared grand total 2000.00. The reported result was `flagged`, `underbilling`, signed difference -124.00 and absolute difference 124.00 against expected 2124.00, with a correct explanation and no prior resolution in the updated response.

**Correction and cleanup:** The developer says the invoice correction path passed through the independently executed integration test; no separate manual correction result was supplied. They deleted only the synthetic invoice and vendor they had created. The final dashboard returned zero vendors, invoices, discrepancy counts, and monetary totals.

**Limitations at the time of this Phase 4 verification:** The engine is deterministic rule-based billing verification, not machine learning or confirmed fraud detection. Potential duplicate line items need human review. There is no authentication or per-user authorization, statutory tax compliance verification, or immutable audit history; invoice updates can replace earlier findings. The React frontend/dashboard was planned for Phase 5 at that time. CodeZero did not run or independently confirm the developer's Phase 4 checks.

## Activity 7 – Phase 5 React Frontend

**CodeZero-assisted implementation:** Replaced the starter landing page with a React Router application shell, accessible responsive navigation, shared status/loading/error/empty UI, a backend health indicator, and a centralized fetch API client. Added vendor and invoice API modules, the live dashboard, vendor list/search/create/edit/details/delete workflows, invoice filters and CRUD/detail views, an exact-integer billing preview, and an Audit Center for status filters, stored findings, re-audit, and resolution. Updated the README and added focused Node built-in money tests.

**Design and integration decisions:** Added `react-router-dom` for navigation and `lucide-react` for interface icons; no chart package or test framework was added. CSS-based charts show the actual dashboard response. The client maps invoice vendor IDs to names from the vendor endpoint, formats backend decimal strings without converting money to JavaScript `Number`, and uses `BigInt` scaled integers and half-up rounding for line previews. Declared amounts stay separate from the preview unless the user selects the explicit copy action. API failures surface backend messages including validation and conflict errors. The health endpoint's direct response is handled separately from the success-envelope API routes.

The audit UI clearly labels duplicate line items as potential issues requiring human review, preserves the distinction between matched grand totals and verified status, and explains that resolution is not proof of correctness. Historical exposure is described as the current stored findings, not an immutable event history. Editing or re-auditing can clear the prior resolution. Backend application code and database configuration were not changed. Credentials were neither accessed nor recorded.

**Dependency installation and issue correction:** The user approved `npm install --prefix client react-router-dom lucide-react`. It succeeded, adding 49 packages; npm reported 0 vulnerabilities. One intermediate production build warned that a dynamic import of the vendors API module was ineffective because it was also statically imported. The client now uses a static import, and the final build completed without warnings.

**CodeZero-run verification and actual results:**

- `npm test --prefix client` — 5 tests passed, 0 failed, 0 skipped. Coverage includes the 2124.00 assessment calculation, negative signed difference formatting, half-up half-cent rounding, quantity/money precision, and percentage bounds.
- `npm run build --prefix client` — passed; Vite transformed 2,264 modules and emitted the production bundle.
- `Push-Location 'D:\BillAudit\server'; try { npm test; if ($LASTEXITCODE -ne 0) { throw 'Backend unit tests failed' } } finally { Pop-Location }` — passed, 12 tests, 0 failures, 0 skipped.
- `Get-ChildItem 'D:\BillAudit\server\src','D:\BillAudit\server\tests' -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE -ne 0) { throw ('Syntax check failed: ' + $_.FullName) } }` — completed successfully for backend source and test JavaScript files.
- `Push-Location 'D:\BillAudit\server'; try { npm run check; if ($LASTEXITCODE -ne 0) { throw 'Backend syntax check failed' } } finally { Pop-Location }` — passed.
- `Push-Location 'D:\BillAudit\server'; try { npm run test:integration; if ($LASTEXITCODE -ne 0) { throw 'Backend integration tests failed' } } finally { Pop-Location }` — passed, 2 tests, 0 failures, 0 skipped. MongoDB connected; health and vendor/invoice API integration checks passed, and the test-managed records were cleaned up by the existing suite.

**Independent developer verification:** CodeZero did not perform independent browser or end-to-end verification. The developer's later independent Phase 5 results, including the reported browser testing, are recorded separately after the Copilot continuation section below.

**Known limitations:** The backend currently has no authentication or per-user authorization; this frontend is intended for trusted local/development use and the write API should not be exposed publicly. There is no pagination, multi-currency support, statutory tax verification, OCR, ML, or confirmed fraud detection. Dashboard numbers are live backend statistics and historical exposure is only the currently stored invoice audit findings. The developer later reported successful browser testing; details are recorded separately below.

## Supplementary GitHub Copilot continuation – React lint cleanup

**Attribution:** CodeZero remains the primary development tool for Phases 1–5 and its implementation and records above are preserved. GitHub Copilot was used only for supplementary debugging and completion after CodeZero reached its daily limit. The following targeted lint cleanup and verification are Copilot-assisted work, not CodeZero work.

**Changes made:** Resolved all 11 initial `react(set-state-in-effect)` warnings in the mobile navigation, vendor form, invoice form, vendor and invoice lists, vendor and invoice detail pages, dashboard, and Audit Center. Form initialization now follows component mount/explicit user actions; navigation closes from navigation/history events; async page data uses request-keyed loading and error state rather than synchronously setting state as an effect starts. Request abort controllers and stale-request guards remain in place, and API error messages, retry behavior, form validation, and UI loading states remain supported. No lint rules were disabled or suppressed. No backend source, MongoDB configuration, or environment file was edited.

**Actual verification results:**

- `npm run lint --prefix client` — baseline: 11 warnings, 0 errors; after changes: 0 warnings, 0 errors.
- `npm test --prefix client` — 5 passed, 0 failed, 0 skipped.
- `npm run build --prefix client` — passed; Vite transformed 2,264 modules and emitted the production bundle.
- `npm run check --prefix server` — passed.
- `npm test --prefix server` — 12 passed, 0 failed, 0 skipped.
- `npm run test:integration --prefix server` — 2 passed, 0 failed, 0 skipped; the configured MongoDB connection, health API, vendor/invoice API behavior, and test-record cleanup all passed.

**Independent browser verification:** No browser/visual QA was performed as part of this Copilot lint cleanup. The developer's later report of successful browser testing is recorded separately below; no individual workflows, viewport measurements, or screenshots were supplied.

## Independent developer verification – Phase 5 (reported)

The developer independently reports these final Phase 5 results. They are separate from CodeZero-run checks and Copilot-run checks above:

- `npm run lint --prefix client` — 0 warnings and 0 errors across 29 files using 104 rules.
- `npm test --prefix client` — 5/5 passed; `npm test --prefix server` — 12/12 passed; `npm run test:integration --prefix server` — 2/2 passed. Total: 19/19 passed, zero failed or skipped.
- `npm run build --prefix client` — passed in 428 ms.
- `npm run check --prefix server` — passed.
- MongoDB connection — successful.
- `git check-ignore server/.env` confirmed the file is ignored; `git ls-files server/.env` returned no tracked file.
- Browser testing — reported successful by the developer. No specific workflows, viewport measurements, or screenshots were supplied, so this record does not claim them.

The developer's automated integration tests use the configured test environment and clean up their own test records. No credential values or browser evidence are included in this record. Tool-run and developer-reported results are kept distinct throughout.

## Phase 6 – Final integration review and quality fix (supplementary Copilot work)

**Attribution:** CodeZero remains the primary development tool responsible for Phases 1–5, including the complete React frontend. This Phase 6 review and the targeted fix below were supplementary GitHub Copilot work. No earlier CodeZero activity or evidence was removed or reattributed.

**Implementation:** Browser review reproduced a vendor deletion HTTP 409 when invoices still referenced that vendor. The Vendors page had incorrectly stored this action failure as a list-loading error, hiding the vendor table until Retry. Copilot separated the delete-action error state from list-loading error state in `client/src/pages/VendorsPage.jsx`. After the change, the API's error is shown while the existing vendor list remains available. Backend source, MongoDB configuration, and environment files were not changed.

**Copilot-assisted browser verification:** The shared local application was checked at desktop 1440×900, tablet 900×1000, and mobile 390×844. The Phase 6 session report said no horizontal overflow was observed while exercising the vendor, invoice, and audit workflows. A later full-page dashboard capture review found horizontal document overflow at tablet and mobile widths. The dashboard's recent-invoices table is clipped at the right edge at those widths, so the earlier observation was incomplete and should not be read as a comprehensive responsive check.

- Vendor search returned only the matching synthetic vendor, and clearing search restored both.
- Invoice search returned only the matching synthetic invoice.
- Vendor filtering and audit-status filtering returned the expected lists, including an empty combined filter; clearing the filters restored both invoices.
- Audit Center Flagged and Verified tabs returned their respective invoices, Pending was empty, and All invoices restored both. Audit search and clearing it returned the expected filtered and complete lists.
- For quantity 2 × 1000.00, 10% discount, and 18% tax: subtotal 2000.00, discount 200.00, taxable base 1800.00, tax 324.00, and expected grand total 2124.00. Declared 2250.00 resulted in flagged overbilling +126.00; declared 2124.00 was verified with 0.00 difference; declared 2000.00 resulted in underbilling -124.00.
- A subtotal mismatch with a matching grand total was flagged. Repeated matching line items produced a potential duplicate warning without changing totals.
- Resolution preserved the original audit finding. Outstanding overbilling decreased from 126.00 to 0.00 while historical overbilling remained 126.00.
- A referenced-vendor deletion returned the expected HTTP 409 message and, after the fix, did not hide the vendor row.

Only unique synthetic records created for these checks were deleted. The final health endpoint returned HTTP 200 with MongoDB connected; the final dashboard summary returned zero vendors, invoices, discrepancy counts, and monetary totals.

**Copilot-run automated verification:** The following commands were run for this Phase 6 completion; all passed:

- `npm run lint --prefix client` — passed; no warnings or errors were reported.
- `npm test --prefix client` — 5 passed, 0 failed or skipped.
- `npm run build --prefix client` — passed; Vite transformed 2,264 modules and completed in 968 ms.
- `npm run check --prefix server` — passed.
- `npm test --prefix server` — 12 passed, 0 failed or skipped.
- `npm run test:integration --prefix server` — 2 passed, 0 failed or skipped; MongoDB connected and integration-managed records were cleaned up.

**Independent developer verification:** These Phase 6 browser checks and automated commands were run using Copilot-assisted tools, not independently rerun by the developer. Earlier developer-reported Phase 5 results remain separately recorded above. No Phase 6 screenshots or independent developer browser results were supplied.

**Not verified at the end of Phase 6:** Cross-browser compatibility, large-dataset behavior, and public deployment were not tested. The client README cleanup was then deferred to Phase 7 and is recorded as completed below. Authentication and per-user authorization remain absent, so the unauthenticated write API must not be exposed publicly.

## Phase 7 – Documentation and demo preparation

**CodeZero attribution:** CodeZero remains the primary development tool for Phases 1–5, including the complete React frontend. No new CodeZero implementation activity is claimed for this phase, and none of the historical CodeZero evidence above has been removed or reattributed.

**Supplementary Copilot work:** Copilot reviewed the existing project documentation and replaced the remaining client starter-template README with project-specific setup and route notes. It prepared a demo guide and interview walkthrough, added an architecture diagram and links to the project documentation, and captured actual local-browser screenshots under `docs/screenshots/`. The screenshots and documents describe the current project; they do not represent new CodeZero contributions.

**Browser and demo activity:** The shared local application was used to prepare and inspect six synthetic invoice scenarios for demonstration: a verified invoice, overbilling, underbilling, a resolved overbilling invoice with its original finding retained, a potential duplicate-line warning, and a component mismatch despite a matching grand total. A new-invoice form was populated with non-persistent preview values for screenshot capture; it was not submitted. The browser review and screenshots were Copilot-assisted, not independently performed by the developer.

The browser CSS viewport was set to 1440×900 for desktop captures, 900×1000 for the tablet dashboard capture, and 390×844 for the mobile dashboard capture. The saved PNGs are full-page captures and may be taller than those viewports. The final capture review confirmed no horizontal document overflow in the desktop pages; the tablet and mobile dashboard captures show horizontal overflow and clipped recent-invoice columns. This responsive layout issue remains unfixed and should be addressed before claiming mobile/tablet readiness. These captures are illustrative only, not a cross-browser or accessibility certification. The developer did not independently capture or review these images; Copilot reviewed them as part of the final repository review.

**Temporary synthetic records:** The records below were created only for the local demo and are intentionally retained temporarily for presentation. They contain synthetic contact data; email addresses use the reserved `.invalid` domain. Delete only these invoices first, then the three vendors, after the developer no longer needs them. Do not clear the database or delete unrelated demo records.

| Record | Identifier |
| --- | --- |
| Apex Industrial Supplies | `6b2652f2d02197b9e9467a9e` |
| Vertex Office Solutions | `6b2652f4d02197b9e9467a9f` |
| Nova Technology Services | `6b2652f7d02197b9e9467aa0` |
| `BA-DEMO-1797673714655-001-CORRECT` | `6b265304d02197b9e9467aa1` |
| `BA-DEMO-1797673714655-002-OVERBILL` | `6b265305d02197b9e9467aa5` |
| `BA-DEMO-1797673714655-003-UNDERBILL` | `6b265306d02197b9e9467aa9` |
| `BA-DEMO-1797673714655-004-RESOLVED` | `6b265307d02197b9e9467aad` |
| `BA-DEMO-1797673714655-005-DUPLICATE` | `6b265309d02197b9e9467ab1` |
| `BA-DEMO-1797673714655-006-COMPONENT` | `6b265309d02197b9e9467ab8` |

**Copilot-run automated verification:** This session ran the following checks after the documentation changes:

- `npm run lint --prefix client` — passed; Oxlint reported no issues.
- `npm test --prefix client` — 5 passed, 0 failed, 0 skipped.
- `npm run build --prefix client` — passed; Vite transformed 2,264 modules and completed in 5.77 seconds.
- `npm run check --prefix server` — passed.
- `npm test --prefix server` — 12 passed, 0 failed, 0 skipped.
- `npm run test:integration --prefix server` — 2 passed, 0 failed, 0 skipped; MongoDB connected and the integration test cleaned up its own records.

Total automated tests in this run: 19 passed, 0 failed, 0 skipped. These checks preceded the final screenshot recapture and responsive-layout documentation correction; those follow-up changes affected only documentation and PNG assets, and the tests were not rerun. The developer has not independently rerun these Phase 7 commands. Authentication and per-user authorization remain unimplemented; do not expose the unauthenticated write API publicly.

The browser dashboard was reloaded after the integration run and still showed three vendors and six demo invoices, confirming that the test suite's cleanup left the retained presentation records intact.
