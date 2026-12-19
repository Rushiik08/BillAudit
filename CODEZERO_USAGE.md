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