# BillAudit

**Intelligent Billing Verification Platform**

BillAudit is a MERN-stack application for helping businesses review supplier invoices and identify billing discrepancies before payment. The React client provides connected dashboard, vendor, invoice, and audit review workflows backed by the Express API.

**Developer:** Rushikesh Santosh Kurukale

**Assessment:** Frigga Cloud Labs Software Developer Intern

## Technology

- React and Vite (`client/`)
- Node.js, Express, and Mongoose (`server/`)
- MongoDB Atlas (configure locally; no credentials are included)
- React Router for frontend navigation
- Lucide React for interface icons

## Start here

- [Demo guide](./DEMO_GUIDE.md) — run the prepared synthetic invoice scenarios and review audit outcomes.
- [Interview walkthrough](./PROJECT_WALKTHROUGH.md) — concise presentation flow, architecture, trade-offs, and limitations.
- [CodeZero usage and attribution](./CODEZERO_USAGE.md) — preserved development evidence and separately attributed verification.

## Architecture

```mermaid
flowchart LR
  Browser --> Client["React client<br/>routes, forms, API client"]
  Client --> API["Express REST API<br/>routes, validation, controllers"]
  API --> Services["Billing and audit services"]
  Services --> Models["Mongoose models"]
  Models --> MongoDB[(MongoDB)]
  Services --> Summary["Audit summary"]
  Summary --> Client
```

Invoice create/update requests are validated by the API, calculated using exact scaled-integer money, and audited before results are returned. The client keeps supplier-declared amounts separate from calculated values. MongoDB stores invoices with their current audit snapshot and resolution data; the dashboard summarizes those currently stored records.

## Screenshots

The images below are genuine captures of the local application with synthetic demo data. They are illustrative captures, not a claim of independent developer testing or a cross-browser certification. The CSS viewport was set to 1440×900 for desktop, 900×1000 for tablet, and 390×844 for mobile; full-page images may be taller than the viewport. The tablet and mobile dashboard captures show horizontal overflow in the recent-invoices table, clipping columns at the right edge. Responsive layout at these widths remains a limitation.

| View | Capture |
| --- | --- |
| Dashboard, desktop | ![BillAudit dashboard](./docs/screenshots/dashboard-desktop.png) |
| Vendor directory | ![BillAudit vendors](./docs/screenshots/vendors-desktop.png) |
| Invoice list and audit status | ![BillAudit invoices](./docs/screenshots/invoices-desktop.png) |
| Invoice form and calculated preview | ![BillAudit invoice calculation preview](./docs/screenshots/invoice-form-preview-desktop.png) |
| Flagged invoice audit | ![BillAudit flagged audit](./docs/screenshots/audit-flagged-desktop.png) |
| Resolved audit with retained findings | ![BillAudit resolved audit](./docs/screenshots/audit-resolution.png) |
| Dashboard, tablet viewport | ![BillAudit tablet dashboard](./docs/screenshots/dashboard-tablet.png) |
| Dashboard, mobile viewport | ![BillAudit mobile dashboard](./docs/screenshots/dashboard-mobile.png) |

## Phase 5 frontend

The client uses a responsive financial-workspace shell with Dashboard, Vendors, Invoices, and Audit Center routes. Dashboard totals, counts, recent invoices, vendor records, invoice details, and stored audit findings are loaded from the backend API; the client does not use mock dashboard numbers.

Vendor management includes list/search, create, edit, details, and delete confirmation. Invoice management includes search and vendor/status filters, create/edit/detail/delete flows, dynamic line items, and the backend audit result after saving. Its billing preview uses scaled integer arithmetic and half-up cent rounding, applies discount before tax, and remains separate from the supplier-declared amounts unless the user explicitly copies the calculated amounts.

The Audit Center can filter pending, verified, flagged, and resolved invoices; compare declared and calculated subtotal, discount, tax, and grand total; inspect discrepancy explanations and potential duplicate-line warnings; re-audit with confirmation; and resolve flagged invoices using a required note. A resolved status records a human review, not proof that declared amounts were correct. Editing or re-auditing can clear the prior resolution and replace findings.

The centralized client API reads `VITE_API_BASE_URL` when set and otherwise uses `http://localhost:5000/api/v1`. To point the client at another local backend, put its `/api/v1` URL in `VITE_API_BASE_URL` in an ignored `client/.env.local` file; the backend must also allow the frontend's origin through its CORS configuration. No database connection detail is sent to or configured in the frontend.

Frontend folders are organized by API modules, reusable common/layout components, dashboard/vendor/invoice/audit features, route pages, money/formatting utilities, and shared responsive styles. Status and discrepancy charts are CSS-based. Financial amounts are displayed in INR as an assessment presentation convention; the app does not support multiple currencies.

Run the frontend checks from the repository root:

```powershell
npm run lint --prefix client
npm test --prefix client
npm run build --prefix client
```

## Prerequisites

- Node.js and npm
- A MongoDB Atlas cluster and database user for local development

## Setup

Install client dependencies:

```powershell
npm install --prefix client
```

Install backend dependencies:

```powershell
Push-Location .\server
npm install
Pop-Location
```

Create `server/.env` from the placeholder file and fill in the values locally:

```powershell
Copy-Item .\server\.env.example .\server\.env
```

Edit `server/.env` locally. Set `MONGODB_URI` to your Atlas connection string and replace its username, password, and cluster host with your actual values. Keep the database path as `billaudit`. Never put real credentials in source code, `server/.env.example`, screenshots, or commits. The `.env` files are excluded by `.gitignore`; the example file contains placeholders only.

For Atlas, use a dedicated database user with only the permissions needed for this application, restrict network access to your development IP where practical, and keep the connection string private. Do not share credentials. Rotate them if they are accidentally exposed.

## Run locally

Open two PowerShell terminals from the repository root.

Backend:

```powershell
Push-Location .\server
npm run dev
```

Frontend:

```powershell
npm run dev --prefix client
```

Vite runs at `http://localhost:5173`; the Express API runs at `http://localhost:5000`. The API loads `server/.env`, validates that `MONGODB_URI` targets the `billaudit` database, and connects to MongoDB before opening its HTTP listener. Startup reports missing configuration, authentication, and network failures without printing the URI or raw database errors. CORS permits the configured local frontend origin.

The health endpoint is `GET http://localhost:5000/api/v1/health`. It reports application and database status without returning connection details. A connected API returns HTTP 200; a disconnected database returns HTTP 503. Stop the API with Ctrl+C to close the HTTP listener and MongoDB connection cleanly.

## Core backend API

All responses use `{ "success": true, "data": ... }` on success and `{ "success": false, "error": { "message": ... } }` for errors.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET, POST | `/api/v1/vendors` | List or create vendors |
| GET, PATCH, DELETE | `/api/v1/vendors/:id` | Retrieve, partially update, or delete a vendor |
| GET, POST | `/api/v1/invoices` | List or create invoices; list accepts optional `?vendorId=` and `?auditStatus=` filters |
| GET, PUT, DELETE | `/api/v1/invoices/:id` | Retrieve, replace, or delete an invoice |
| POST | `/api/v1/invoices/:id/audit` | Recalculate and persist an audit |
| GET | `/api/v1/invoices/:id/audit` | Retrieve the stored audit and resolution |
| PATCH | `/api/v1/invoices/:id/resolve` | Resolve a flagged invoice with a note |
| GET | `/api/v1/audits/summary` | Return invoice, vendor, audit and exposure totals |
| GET | `/api/v1/health` | Report API and database connection status |

Resolution request:

```json
{ "resolutionNote": "Reviewed and accepted for follow-up." }
```

The note must be non-empty; only flagged invoices can be resolved. A successful response retains findings and amounts, sets status to `resolved`, and records the note and time; resolution does not mean the invoice was financially correct. Re-auditing recalculates and may return the invoice to `flagged` or `verified`. Editing an invoice recalculates its audit and clears any prior resolution. Invalid IDs/notes return 400, missing invoices 404, and resolving a non-flagged invoice returns 409.

Audit retrieval and re-audit responses follow this structure (amounts are decimal strings):

```json
{
  "success": true,
  "data": {
    "auditStatus": "flagged",
    "audit": {
      "classification": "overbilling",
      "signedGrandTotalDifference": "126.00",
      "absoluteGrandTotalDifference": "126.00",
      "discrepancies": [{
        "code": "GRAND_TOTAL_MISMATCH",
        "field": "grandTotal",
        "declaredAmount": "2250.00",
        "expectedAmount": "2124.00",
        "signedDifference": "126.00",
        "absoluteDifference": "126.00",
        "explanation": "Declared grand total is 126.00 higher than the calculated grand total."
      }],
      "duplicateLineWarnings": [],
      "auditedAt": "2026-12-19T00:00:00.000Z"
    },
    "resolution": null
  }
}
```

A legacy, not-yet-audited invoice returns `auditStatus: "pending"` and `audit: null`.

The summary response includes `totalInvoices`, `totalVendors`, individual pending/verified/flagged/resolved counts and `invoiceCountsByAuditStatus`, `totalDeclaredInvoiceAmount`, `totalCalculatedInvoiceAmount`, `historicalExposure` positive/negative totals, `outstandingFlaggedOverbilling`, and `discrepancyCountsByType`. Historical exposure includes resolved audit findings; outstanding overbilling includes only currently flagged invoices with positive grand-total differences. Money fields use decimal strings. Component discrepancy amounts are never summed to determine exposure.

Vendor fields are `name` (required), `email`, `phoneNumber`, `gstin`, and `address`. Invoice create/replace accepts `invoiceNumber`, `vendorId`, ISO `invoiceDate`, optional ISO `dueDate`, `lineItems`, declared `subtotal`, `taxAmount`, `discountAmount`, `grandTotal`, and optional `notes`. Each item accepts `description`, `quantity`, `unitPrice`, and optional `discountPercentage` and `taxPercentage`.

Vendors and invoices have Mongoose timestamps. Invoices keep declared amounts separately from calculated amounts and are audited on create/update: they receive `verified` if no amount mismatches or duplicate-line warnings exist, otherwise `flagged`. An invoice number is unique per vendor, compared after trimming and case normalization; another vendor may use the same number. A vendor cannot be deleted while invoices reference it.

### Billing precision and rules

The current single-currency assumption is two decimal places. Unit prices and declared money allow at most two decimals, quantities at most three, and rates at most two. Calculations convert these inputs to scaled integers with `BigInt`; no floating-point arithmetic is used. At each line stage, round half up to cents: gross = quantity × unit price; discount = gross × discount rate; taxable = gross − discount; tax = taxable × tax rate; final = taxable + tax. Invoice subtotal sums line gross amounts, and expected total = subtotal − discounts + tax. Declared amounts are never overwritten by calculated results.

The audit compares declared subtotal, discount, tax and grand total against calculated values with exact integer cents and zero-cent tolerance. Mismatch codes are `SUBTOTAL_MISMATCH`, `DISCOUNT_MISMATCH`, `TAX_MISMATCH`, and `GRAND_TOTAL_MISMATCH`; each result includes declared/expected values, signed and absolute difference, and an explanation. Signed grand-total difference is declared minus expected: positive means `overbilling`, negative `underbilling`, zero `matched`. Any component mismatch flags the invoice even when its grand total matches. Potential duplicate line items are warnings only, matched by normalized description and identical quantity, price, discount and tax inputs; no lines or totals are changed. Exposure is calculated from the grand-total difference only, never by summing component differences.

Validation rejects missing required values, malformed ObjectIds/dates, empty line-item arrays, non-positive quantities, negative prices/totals, and rates outside 0–100. Invalid input returns 400, missing records 404, duplicate invoice numbers and referenced-vendor deletion 409, and unexpected errors return a generic 500 response without database internals. Optional GSTIN validation only checks a basic 15-character format.

### Backend checks and tests

```powershell
Push-Location .\server
npm test
npm run check
npm run test:integration
Pop-Location
```

`npm test` runs database-free unit tests using Node's built-in test runner. `npm run test:integration` requires `server/.env` to point to `billaudit`; it creates uniquely marked vendor/invoice records in the application collections and removes only records created by that run. It never clears collections or drops the database, and should not be run against production data. Integration tests bind to an ephemeral local port rather than port 5000.

Phase 2's separate `npm run db:verify` checks connection and CRUD in the dedicated `billaudit_phase2_verification` collection; it does not replace API integration tests.

`npm run check` syntax-checks the backend server entry point. For a full manual syntax check, use `node --check` on the source, scripts, and test files.

## Frontend verification

`npm run lint --prefix client` runs Oxlint. `npm test --prefix client` runs Node's built-in tests for exact integer money calculations, supported input precision, rounding, and signed difference formatting. `npm run build --prefix client` creates the Vite production bundle.

### Phase 5 contribution and independent verification

CodeZero by Frigga Cloud Labs was the primary development tool for Phases 1–5, including the complete React frontend implementation. The activity-by-activity contribution and verification record is in [CODEZERO_USAGE.md](./CODEZERO_USAGE.md). GitHub Copilot was used only as a supplementary tool to debug the 11 React state-in-effect lint warnings and reduce them to zero; its work is separately attributed in that record.

The developer independently reports the following Phase 5 verification results:

- Frontend lint: 0 warnings and 0 errors across 29 files using 104 rules.
- Frontend tests: 5/5 passed; backend unit tests: 12/12 passed; MongoDB integration tests: 2/2 passed — 19/19 total, with zero failures or skips.
- Frontend production build: passed in 428 ms; backend syntax check: passed; MongoDB connection: successful.
- `server/.env` was confirmed ignored and untracked.
- Browser testing was reported as successful. No individual scenarios, viewport measurements, or screenshots were supplied, so none are claimed here.

These are developer-reported independent results, not results attributed to CodeZero or GitHub Copilot. The integration suite uses the configured local database and cleans up its own test records; do not run it against production data.

### Phase 6 integration review and verification

**Attribution:** CodeZero remains the primary development tool for Phases 1–5. GitHub Copilot provided supplementary Phase 6 review and the targeted vendor-list fix; prior CodeZero implementation and evidence were preserved.

**Copilot-assisted fix:** A vendor deletion rejected with HTTP 409 because invoices referenced the vendor was incorrectly treated as a vendor-list loading error, hiding the list until Retry. The delete-action error now has separate state from list-loading errors, so the existing vendor list remains visible alongside the error message. No backend or MongoDB configuration was changed.

**Copilot-assisted browser verification:** The shared local application was exercised at desktop **1440×900**, tablet **900×1000**, and mobile **390×844**. The Phase 6 vendor, invoice, and audit workflow checks recorded no horizontal overflow. A later full-page dashboard capture review found horizontal document overflow at tablet and mobile widths, with recent-invoice table columns clipped at the right edge; the earlier observation was not an app-wide responsive check. Browser checks confirmed:

- Vendor search isolates the matching vendor; clearing search restores both test vendors.
- Invoice search isolates the matching invoice. Vendor and audit-status filters return the expected verified, flagged, and empty combined-filter results; clearing filters restores both invoices.
- Audit Center status tabs show the matching flagged or verified records, show no pending records, and restore both records when “All invoices” is selected. Audit search and clearing it also return the expected records.
- With quantity 2, unit price 1000.00, 10% discount, and 18% tax, the calculated figures were subtotal 2000.00, discount 200.00, taxable base 1800.00, tax 324.00, and expected total 2124.00. A declared total of 2250.00 was flagged as overbilling by 126.00; 2124.00 was verified with zero difference; 2000.00 was flagged as underbilling with signed difference -124.00.
- A component mismatch with a matching grand total was flagged, and matching line items produced a potential duplicate warning for human review.
- Resolving the overbilling review preserved its original findings. Dashboard outstanding overbilling changed from 126.00 to 0.00 while historical exposure remained 126.00.
- The referenced-vendor deletion conflict displayed the HTTP 409 message without hiding the vendor list.

All unique synthetic records created for these browser checks were deleted. The final API summary returned zero vendors, invoices, discrepancy counts, and monetary totals. The API health endpoint returned HTTP 200 with the database connected.

**Actual automated verification run for Phase 6:** `npm run lint --prefix client` passed with no warnings or errors reported; `npm test --prefix client` passed 5/5; `npm run build --prefix client` passed (Vite transformed 2,264 modules, build completed in 968 ms); `npm run check --prefix server` passed; `npm test --prefix server` passed 12/12; and `npm run test:integration --prefix server` passed 2/2 with MongoDB connected and test records cleaned up. Total: 19 tests passed, zero failed or skipped.

**Independent developer verification:** The browser interactions and automated commands above were run through the Copilot-assisted session, not independently rerun by the developer. The developer-reported Phase 5 results above remain separately attributed; no Phase 6 screenshot evidence or separate developer-run browser results were supplied.

**Remaining unverified at the end of Phase 6:** Cross-browser compatibility, large-dataset behavior, and public deployment were not tested. The client README cleanup was then deferred and has since been completed in Phase 7. Authentication and per-user authorization are not implemented; do not expose the API publicly.

### Phase 7 documentation and demo preparation

The project now includes a synthetic-data [demo guide](./DEMO_GUIDE.md), an [interview walkthrough](./PROJECT_WALKTHROUGH.md), and project-specific frontend setup notes in [client/README.md](./client/README.md). Local browser captures are stored in `docs/screenshots/`. The demo records are intentionally retained temporarily for presentation; the guide lists the exact record IDs and safe cleanup order. They are synthetic records, not production data.

Copilot-assisted browser capture and this documentation work are recorded separately from CodeZero's Phases 1–5 implementation in [CODEZERO_USAGE.md](./CODEZERO_USAGE.md). The screenshots are not independent developer verification. The session's Phase 7 client/server check set passed: lint, client tests (5/5), production build, backend syntax check, backend unit tests (12/12), and MongoDB integration tests (2/2). These results preceded the final screenshot recapture and responsive-layout documentation correction; those follow-up changes affected only documentation and PNG assets, and tests were not rerun. These are session-run results, not independent developer results.

### Limitations

This deterministic arithmetic check is rule-based, not machine learning, and does not establish contract terms, legal tax treatment, fraud, or intent. Duplicate-line matches may be legitimate and require human review. There is no immutable historical audit trail; editing an invoice replaces its prior audit findings when it recalculates. This application has no authentication or per-user data isolation, so expose its write API only in a trusted local/development environment. There is no pagination, multi-currency support, statutory tax compliance verification, product catalog, OCR or invoice PDF extraction, or payment blocking. The dashboard's recent-invoices table overflows horizontally at the captured tablet and mobile widths and needs a responsive layout follow-up. Dashboard historical exposure is based on the audit findings currently stored on invoices, not an immutable event history.

**Phase 2 verification status:** The user independently reports that `npm run db:verify` completed successfully, including the MongoDB connection, health endpoint, CRUD operations, and connection closure. The user checked Atlas IP access and database-user permissions and corrected the local connection string, including `authSource=admin`. The precise cause of the initial connection failure was not confirmed. This is the user's independent verification report; CodeZero did not rerun the database check.

### Phase 3 verification status

The developer independently reports that `npm run check --prefix server` passed, `npm test --prefix server` passed all 5 unit tests, and `npm run test:integration --prefix server` passed both integration tests. `git check-ignore server/.env` confirmed that the credentials file is excluded from Git.

The developer also manually tested the running API with PowerShell `Invoke-RestMethod`: health returned `ok` with the database connected; vendor and invoice creation succeeded; duplicate invoice creation and deleting a referenced vendor both returned HTTP 409; and deleting the test invoice/vendor left vendor and invoice list endpoints empty.

For the manual invoice test, quantity 2 at 1000.00 per unit produced a gross of 2000.00, a 200.00 discount, taxable amount 1800.00, tax of 324.00, and calculated expected grand total 2124.00. The API returned those calculated values while preserving the separately declared grand total of 2250.00. The developer identified the 126.00 difference as a potential overbilling amount. The invoice remained pending at that time because discrepancy detection was not yet implemented.

During independent testing, startup reported that port 5000 was already occupied. The developer did not terminate that process or change port configuration; they verified the functional health, vendor, and invoice endpoints on the already-running BillAudit backend instead. These are developer-reported independent results, not tests rerun by CodeZero.

### Phase 4 independent developer verification

The developer independently confirmed the Phase 4 feature branch and that `server/.env` is ignored and untracked. They report that `npm run check --prefix server` passed, `npm test --prefix server` passed 12 tests with zero failures/skips, and `npm run test:integration --prefix server` passed 2 tests with zero failures/skips; MongoDB Atlas connected successfully.

Using live API calls, the developer reports that health returned `ok` with the database connected; the initial summary had zero vendors and invoices; and a unique synthetic vendor and invoice were created and audited. For quantity 2 at 1000.00, 10% discount and 18% tax, the engine returned subtotal 2000.00, discount 200.00, taxable amount 1800.00, tax 324.00, and expected total 2124.00. With declared total 2250.00, the invoice was `flagged` as `overbilling`, with signed difference 126.00 and `GRAND_TOTAL_MISMATCH`; the explanation was correct and the declared amounts remained preserved. The audit was retrieved, and the dashboard reported one vendor, one invoice, one flagged invoice, historical potential overbilling 126.00, and outstanding flagged overbilling 126.00.

The developer resolved the invoice with a note. The audit became `resolved`, with its note, timestamp, original discrepancy, and 126.00 difference preserved. The dashboard then reported zero flagged and one resolved invoice; historical potential overbilling remained 126.00 while outstanding flagged overbilling became 0.00. They then updated the same invoice with declared grand total 2000.00; it was flagged as `underbilling` against expected 2124.00, with signed difference -124.00, absolute difference 124.00, a correct explanation, and no previous resolution in the updated response.

The invoice correction path is covered by the independently reported integration-test success; no separate manual correction result was supplied. The developer reports deleting only the synthetic invoice and vendor; the final dashboard returned zero vendors, invoices, discrepancy counts, and monetary totals. These manual and automated results are independently reported by the developer, not tests rerun by CodeZero. They do not constitute a complete independent source-code review.
