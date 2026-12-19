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

Vite runs at `http://localhost:5173`; the Express API runs at `http://localhost:5000`. The initial health endpoint is `GET http://localhost:5000/api/v1/health`. CORS permits the configured local frontend origin.

The database connection module is available for future application wiring. The initial server and health endpoint do not connect to MongoDB.

## Checks

```powershell
npm run build --prefix client
Push-Location .\server
npm run check
Pop-Location
```

The backend `check` script verifies the server entry point's JavaScript syntax. No automated test suite has been added in this initialization phase.
