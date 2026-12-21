import { ReceiptData } from '@/types/receipt';
import { escapeHtml as e } from "@/utils/html-escape";
import { renderA4Document, renderFacts } from "@/utils/pdf-a4-layout";
import { PDF_COLORS } from "@/utils/pdf-theme";

const RECEIPT_CSS = `
  .receipt-tag { display: inline-block; margin-left: 6px; padding: 1px 8px; background: #dcefe4; color: #14573a; font-size: 11px; font-weight: 600; }
  .receipt-total { display: flex; justify-content: space-between; align-items: center; margin-top: 16px; padding: 13px 20px; background: ${PDF_COLORS.green}; color: #fff; border: 1.5px solid ${PDF_COLORS.gold}; }
  .receipt-total b { font-family: 'Cormorant Garamond', serif; font-size: 35px; line-height: 1; color: ${PDF_COLORS.goldLight}; }
  .receipt-seal { flex: none; width: 94px; height: 94px; border: 3px solid #b3261e; border-radius: 50%; padding: 4px; color: #b3261e; font-weight: 700; text-align: center; transform: rotate(-10deg); }
  .receipt-seal > div { height: 100%; border: 1px dashed #b3261e; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; overflow: hidden; }
  .receipt-seal span { font-size: 7px; line-height: 1.25; text-transform: uppercase; }
  .receipt-seal strong { font-size: 9px; line-height: 1.2; text-transform: uppercase; }
  .receipt-terms { list-style: disc; padding-left: 14px; }
`;

export function renderReceiptToHtml(data: ReceiptData): string {
  const { academy, student, payment, authority, termsAndConditions } = data;
  const isFullWaiver = payment.amount === 0;
  const money = (amount: number) => `${e(payment.currency || '₹')} ${amount.toFixed(2)}`;

  // The round "Payment Successful" seal repeats the academy name over two lines: the last word goes on the second.
  const nameWords = academy.name.trim().split(/\s+/);
  const stampName =
    nameWords.length > 1
      ? `${e(nameWords.slice(0, -1).join(' '))}<br/>${e(nameWords[nameWords.length - 1])}`
      : e(academy.name);

  const waiverTag = payment.discountPercentage
    ? `<span class="receipt-tag">${e(payment.discountPercentage)}% Fee Waived Off</span>`
    : isFullWaiver
      ? `<span class="receipt-tag">100% Fee Waived Off</span>`
      : '';

  const discountRow = payment.discountAmount
    ? `<tr>
        <td>Fee Waiver / Discount (${e(payment.discountPercentage)}% OFF)</td>
        <td class="num" style="color: #14573a; font-weight: 600;">- ${money(payment.discountAmount)}</td>
      </tr>`
    : '';

  const shippingRow = payment.shippingAmount
    ? `<tr><td>Shipping Charges</td><td class="num">${money(payment.shippingAmount)}</td></tr>`
    : '';

  // GST is INCLUDED in the amounts above; shown as a memo line so the rows still sum to the total.
  const gstNote = payment.gstAmount
    ? `<p>Includes GST (${e(payment.gstRatePercent ?? 18)}% inclusive): ${money(payment.gstAmount)}${
        payment.baseAmount !== undefined ? `<br/>Taxable value: ${money(payment.baseAmount)}` : ''
      }</p>`
    : '';

  const bodyHtml = `
    ${renderFacts([
      { label: "Received From", value: student.name },
      { label: "Receipt ID", value: payment.receiptId },
      { label: "Address", value: student.address, wide: true },
      { label: "Phone", value: student.phone },
      { label: "Date", value: payment.date },
      { label: "Payment Method", value: payment.method, wide: true },
    ])}

    <table class="card-table">
      <thead><tr><th>Description</th><th class="num">Amount</th></tr></thead>
      <tbody>
        <tr>
          <td>
            <b>${e(payment.courseName)}</b><br/>
            ${e(payment.typeLabel || (payment.courseName === 'Book Order' ? 'Books' : 'Course / Enrollment Fee'))}
            ${waiverTag}
          </td>
          <td class="num">${money(payment.originalAmount ?? (payment.amount - (payment.shippingAmount || 0)))}</td>
        </tr>
        ${discountRow}
        ${shippingRow}
      </tbody>
    </table>`;

  const summaryHtml = `
      <div class="receipt-total">
        <span class="doc-serif" style="font-size: 23px; font-weight: 600;">Grand Total</span>
        <b>${money(payment.amount)}</b>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-top: 14px; font-size: 12.5px;">
        <div class="receipt-seal"><div>
          <span>${stampName}</span>
          <strong>${isFullWaiver ? 'Waiver<br/>Granted' : 'Payment<br/>Successful'}</strong>
        </div></div>
        <div style="text-align: right;">${gstNote}</div>
      </div>`;

  return renderA4Document({
    title: "Payment Receipt",
    academy,
    authority,
    bodyHtml,
    summaryHtml,
    noteHtml: `<b>Terms &amp; Conditions</b><ul class="receipt-terms">${termsAndConditions.map((term) => `<li>${e(term)}</li>`).join('')}</ul>`,
    extraCss: RECEIPT_CSS,
  });
}
