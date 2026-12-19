# BillAudit interview walkthrough

## One-minute introduction

BillAudit is a MERN application that helps a reviewer compare supplier-declared invoice amounts with deterministic line-item calculations. It flags amount mismatches and potential duplicate lines, preserves a stored audit snapshot, and records a human resolution note without treating resolution as proof that the invoice was correct.

## Architecture

The React/Vite client uses a centralized API layer to call an Express REST API. Routes validate requests and pass them through controllers and services; Mongoose models persist vendor and invoice data in MongoDB. Billing and discrepancy services calculate exact monetary values and store the current audit result. The dashboard reads aggregate counts and exposure from the API.

Use the architecture diagram and endpoint reference in the [root README](./README.md) for a deeper explanation.

## Suggested five-minute presentation

1. **Business problem:** Invoice arithmetic can be inconsistent even when a grand total looks plausible. The application helps reviewers locate differences before payment.
2. **Dashboard:** Show status counts, current financial exposure, and the recent invoice list.
3. **Calculation:** Explain the order: line gross, discount, taxable amount, tax, and expected total. The backend uses scaled integers with `BigInt` and half-up cent rounding rather than floating-point money arithmetic.
4. **Audit:** Compare the correct 2124.00 case with the 2250.00 overbilling (+126.00) and 2000.00 underbilling (-124.00) cases. Then show the duplicate warning or the component mismatch with a matching total.
5. **Human review:** Open the resolved invoice. Its resolution note is saved while the original audit finding remains visible.
6. **Engineering:** Briefly show the client/API/model separation, validation and error handling, unit and integration test commands, and the documented security limitations.

The step-by-step data and screen references are in the [demo guide](./DEMO_GUIDE.md).

## Design and engineering decisions

- **Exact decimal handling:** Monetary calculations use integer-scaled values and explicit rounding; the frontend preview does not replace the backend's audit result.
- **Keep source amounts:** Supplier-declared values remain separate from calculated values to make comparisons transparent.
- **Audits are snapshots:** Editing or re-auditing recalculates the current findings. This is not an immutable event history.
- **Warn, do not decide:** Potential duplicates require human review; they are not automatically deleted or treated as fraud.
- **Small trusted environment:** Authentication, user-level authorization, pagination, multi-currency handling, OCR, and statutory tax compliance are outside the current scope.

## Verification commands

From the repository root:

```powershell
npm run lint --prefix client
npm test --prefix client
npm run build --prefix client
npm run check --prefix server
npm test --prefix server
npm run test:integration --prefix server
```

The integration test requires the local MongoDB configuration and cleans up only its own test records. Do not run it against production data.

## Attribution

CodeZero by Frigga Cloud Labs was the primary development tool for Phases 1–5, including the complete React implementation. GitHub Copilot was supplementary: it helped debug the Phase 5 React lint warnings and supported the Phase 6 review and Phase 7 documentation/demo preparation. The developer's reported independent checks are separately identified in [CODEZERO_USAGE.md](./CODEZERO_USAGE.md); Copilot work is not attributed to CodeZero.
