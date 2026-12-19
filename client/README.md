# BillAudit client

The client is a React and Vite application for managing vendors and invoices, previewing invoice calculations, and reviewing persisted audit findings. It communicates with the Express API; MongoDB credentials are never configured in the browser.

## Run locally

From the repository root, install the client dependencies and start Vite:

```powershell
npm install --prefix client
npm run dev --prefix client
```

The default API base is `http://localhost:5000/api/v1`. To use another local API, set `VITE_API_BASE_URL` to its `/api/v1` URL in an ignored `client/.env.local` file. Configure the backend CORS origin to allow the Vite origin. Do not put database credentials in frontend environment variables.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Dashboard summary and recent invoices |
| `/vendors` | Vendor search and management |
| `/vendors/new` | Create a vendor |
| `/vendors/:id` | Vendor details and editing |
| `/invoices` | Invoice search, vendor/status filters, and list |
| `/invoices/new` | Create and automatically audit an invoice |
| `/invoices/:id` | Invoice details and stored audit |
| `/invoices/:id/edit` | Edit and re-audit an invoice |
| `/audits` | Filter, inspect, re-audit, and resolve invoices |

Invoice amounts are displayed using the INR presentation convention. The line-item preview uses scaled integer arithmetic with half-up rounding and applies discounts before tax. The backend remains authoritative; declared invoice values are not silently replaced by preview values.

## Client checks

Run these commands from the repository root:

```powershell
npm run lint --prefix client
npm test --prefix client
npm run build --prefix client
```

Linting uses Oxlint. Tests use Node's built-in test runner for the shared money utilities. The production bundle is generated in `client/dist/`; generated output should not be committed.

For project architecture, API contracts, limitations, and the complete local setup, see the [root README](../README.md). For the guided synthetic-data demo, see [DEMO_GUIDE.md](../DEMO_GUIDE.md).
