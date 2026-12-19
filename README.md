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

## Checks

```powershell
npm run build --prefix client
Push-Location .\server
npm run check
npm run db:verify
Pop-Location
```

`db:verify` requires the local `server/.env` to point to the `billaudit` database. It verifies database connection and the health endpoint, then inserts, retrieves, updates, and deletes a unique temporary document in the dedicated `billaudit_phase2_verification` collection. Cleanup removes only that run's document; the script never drops collections or databases. It closes its temporary listener and database connection when finished. Do not run it against a production database.

**Phase 2 verification status:** The user independently reports that `npm run db:verify` completed successfully, including the MongoDB connection, health endpoint, CRUD operations, and connection closure. The user checked Atlas IP access and database-user permissions and corrected the local connection string, including `authSource=admin`. The precise cause of the initial connection failure was not confirmed. This is the user's independent verification report; CodeZero did not rerun the database check.

The backend `check` script verifies the server entry point's JavaScript syntax. The repository does not yet include a separate automated unit-test suite.
