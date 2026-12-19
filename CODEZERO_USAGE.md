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

**Current limitations:** The engine is deterministic rule-based billing verification, not machine learning or confirmed fraud detection. Potential duplicate line items need human review. There is no authentication or per-user authorization, statutory tax compliance verification, or immutable audit history; invoice updates can replace earlier findings. The React frontend/dashboard is planned for Phase 5. CodeZero did not run or independently confirm the developer's Phase 4 checks.