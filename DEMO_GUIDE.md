# BillAudit demo guide

This guide uses the prepared synthetic records in the local assessment environment. It does not require creating or deleting data during the demonstration.

## Before the demo

1. Follow the local setup instructions in the [root README](./README.md); keep `server/.env` private and local.
2. Start the backend and client in separate terminals.
3. Open `http://localhost:5173` and confirm the API status is connected.
4. The dashboard should show three vendors and six invoices. If the records are absent, do not use production data; recreate only synthetic examples in a local development database using the scenarios below, or skip the data-dependent demo.

## Suggested walkthrough

### 1. Dashboard

Start at the dashboard to show invoice status counts, declared/calculated totals, historical exposure, outstanding flagged overbilling, and recent invoices. The values come from the API summary, not hard-coded sample metrics.

### 2. Vendor directory

Open **Vendors** and search for `Apex`, then clear the search. The directory includes three synthetic vendors:

- Apex Industrial Supplies
- Vertex Office Solutions
- Nova Technology Services

Do not delete a vendor while its invoices are still present; the API correctly rejects deletion of referenced vendors.

### 3. Invoice list

Open **Invoices**. Search using the unique prefix `BA-DEMO-1797673714655`, then try vendor and audit-status filters. Clear the search and filters to restore the complete six-invoice list.

### 4. Billing calculation

Open a demo invoice to show line items, declared amounts, calculated totals, and the saved audit result. The clean scenario uses quantity 2, unit price 1000.00, 10% discount, and 18% tax:

| Calculation | Amount |
| --- | ---: |
| Subtotal | 2000.00 |
| Discount | 200.00 |
| Taxable amount | 1800.00 |
| Tax | 324.00 |
| Calculated grand total | 2124.00 |

Discount is applied before tax. The system keeps declared amounts separate from calculated values.

### 5. Audit outcomes

Open **Audit Center** and use the status tabs and invoice search to inspect these scenarios:

| Invoice suffix | Scenario | Expected result |
| --- | --- | --- |
| `001-CORRECT` | Declared grand total 2124.00 | Verified; difference 0.00 |
| `002-OVERBILL` | Declared grand total 2250.00 | Flagged overbilling; signed difference +126.00 |
| `003-UNDERBILL` | Declared grand total 2000.00 | Flagged underbilling; signed difference -124.00 |
| `004-RESOLVED` | Overbilling review recorded | Resolved status; original +126.00 finding remains visible |
| `005-DUPLICATE` | Potential duplicate line | Warning for human review; matching total alone does not verify the invoice |
| `006-COMPONENT` | Component mismatch with a matching grand total | Flagged because component checks also matter |

For the resolved case, show the resolution note and the retained discrepancy. Resolution records a review decision; it does not assert that the original invoice was correct.

## Screenshots

The local browser captures are available in [`docs/screenshots/`](./docs/screenshots/). They use synthetic demo data. See [CODEZERO_USAGE.md](./CODEZERO_USAGE.md) for attribution and the distinction between Copilot-assisted capture and independent developer verification.

## Temporary demo data and cleanup

These records were prepared for local presentation and are intentionally being retained temporarily. They are not production data. When the demonstration is finished, delete only these six invoices first, then delete the three vendors listed in [CODEZERO_USAGE.md](./CODEZERO_USAGE.md). The invoice and vendor IDs are recorded there so cleanup can target only these exact records. Never clear a collection or delete unrelated developer data.
