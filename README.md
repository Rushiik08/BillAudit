# BillAudit

**Intelligent Billing Verification Platform**

BillAudit is a MERN-stack project foundation for helping businesses review supplier invoices. Authentication, supplier/product management, invoice verification, and other business features are not implemented yet.

## Technology

- React and Vite (`client/`)
- Node.js, Express, and Mongoose (`server/`)
- MongoDB Atlas (configure locally; no credentials are included)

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
| GET, POST | `/api/v1/invoices` | List or create invoices; list accepts optional `?vendorId=` |
| GET, PUT, DELETE | `/api/v1/invoices/:id` | Retrieve, replace, or delete an invoice |
| GET | `/api/v1/health` | Report API and database connection status |

Vendor fields are `name` (required), `email`, `phoneNumber`, `gstin`, and `address`. Invoice create/replace accepts `invoiceNumber`, `vendorId`, ISO `invoiceDate`, optional ISO `dueDate`, `lineItems`, declared `subtotal`, `taxAmount`, `discountAmount`, `grandTotal`, and optional `notes`. Each item accepts `description`, `quantity`, `unitPrice`, and optional `discountPercentage` and `taxPercentage`.

Vendors and invoices have Mongoose timestamps. Invoices keep declared amounts separately from calculated amounts and start with `auditStatus: "pending"`. An invoice number is unique per vendor, compared after trimming and case normalization; another vendor may use the same number. A vendor cannot be deleted while invoices reference it.

### Billing precision and rules

The current single-currency assumption is two decimal places. Unit prices and declared money allow at most two decimals, quantities at most three, and rates at most two. Calculations convert these inputs to scaled integers with `BigInt`; no floating-point arithmetic is used. At each line stage, round half up to cents: gross = quantity × unit price; discount = gross × discount rate; taxable = gross − discount; tax = taxable × tax rate; final = taxable + tax. Invoice subtotal sums line gross amounts, and expected total = subtotal − discounts + tax. Declared amounts are never overwritten by calculated results. This does not validate tax law, currency, or whether the declared amounts agree with the calculated ones; discrepancy review is a later phase.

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

Phase 2's separate `npm run db:verify` checks connection and CRUD in the dedicated `billaudit_phase2_verification` collection; it does not replace the Phase 3 API integration tests.

`npm run check` syntax-checks the backend server entry point. For a full manual syntax check, use `node --check` on the source, scripts, and test files.

### Limitations

This phase has no authentication or per-user data isolation, so expose the API only in a trusted local/development environment. There is no pagination, multi-currency support, tax-law validation, product catalog, automated discrepancy detection, OCR, or frontend invoice/vendor UI. The invoice audit status is only initialized to pending.

**Phase 2 verification status:** The user independently reports that `npm run db:verify` completed successfully, including the MongoDB connection, health endpoint, CRUD operations, and connection closure. The user checked Atlas IP access and database-user permissions and corrected the local connection string, including `authSource=admin`. The precise cause of the initial connection failure was not confirmed. This is the user's independent verification report; CodeZero did not rerun the database check.

### Phase 3 verification status

The developer independently reports that `npm run check --prefix server` passed, `npm test --prefix server` passed all 5 unit tests, and `npm run test:integration --prefix server` passed both integration tests. `git check-ignore server/.env` confirmed that the credentials file is excluded from Git.

The developer also manually tested the running API with PowerShell `Invoke-RestMethod`: health returned `ok` with the database connected; vendor and invoice creation succeeded; duplicate invoice creation and deleting a referenced vendor both returned HTTP 409; and deleting the test invoice/vendor left vendor and invoice list endpoints empty.

For the manual invoice test, quantity 2 at 1000.00 per unit produced a gross of 2000.00, a 200.00 discount, taxable amount 1800.00, tax of 324.00, and calculated expected grand total 2124.00. The API returned those calculated values while preserving the separately declared grand total of 2250.00. The developer identified the 126.00 difference as a potential overbilling amount. The invoice remained pending because discrepancy detection and review are not implemented until Phase 4.

During independent testing, startup reported that port 5000 was already occupied. The developer did not terminate that process or change port configuration; they verified the functional health, vendor, and invoice endpoints on the already-running BillAudit backend instead. These are developer-reported independent results, not tests rerun by CodeZero.
