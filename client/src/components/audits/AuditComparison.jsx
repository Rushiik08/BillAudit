import { formatScaledCurrency, decimalToScaledInteger } from '../../utils/money.js'

const comparisons = [
  ['Subtotal', 'subtotal', 'subtotal'],
  ['Discount', 'discountAmount', 'totalDiscount'],
  ['Tax', 'taxAmount', 'totalTax'],
  ['Grand total', 'grandTotal', 'expectedGrandTotal'],
]

export default function AuditComparison({ invoice, audit }) {
  return (
    <>
      <div className="table-scroll audit-comparison-scroll">
        <table className="data-table audit-comparison">
          <thead>
            <tr><th>Amount</th><th>Declared</th><th>Calculated</th><th>Difference</th></tr>
          </thead>
          <tbody>
            {comparisons.map(([label, declaredKey, calculatedKey]) => {
              const declared = invoice?.declaredAmounts?.[declaredKey] ?? '0.00'
              const expected = invoice?.calculatedAmounts?.[calculatedKey] ?? '0.00'
              const difference = declaredKey === 'grandTotal' && audit
                ? decimalToScaledInteger(audit.signedGrandTotalDifference, 2, label)
                : decimalToScaledInteger(declared, 2, label) -
                  decimalToScaledInteger(expected, 2, label)
              return (
                <tr key={label}>
                  <td className="table-primary">{label}</td>
                  <td>{formatScaledCurrency(declared)}</td>
                  <td>{formatScaledCurrency(expected)}</td>
                  <td className={difference < 0n ? 'amount-negative' : difference === 0n ? '' : 'amount-positive'}>
                    {formatScaledCurrency(difference)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="audit-comparison-note">
        A matched grand total alone does not mean an invoice is verified; component differences or potential duplicate lines can still require review.
      </p>
    </>
  )
}
