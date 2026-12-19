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