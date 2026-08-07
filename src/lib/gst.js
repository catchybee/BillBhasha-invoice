// Rates: 0, 5, 12, 18, 28
export function calculateTaxes(subtotal, rate, isInterState) {
  if (rate === 0) return { cgst: 0, sgst: 0, igst: 0, total: subtotal };
  
  const round2 = (num) => Math.round((num + Number.EPSILON) * 100) / 100;
  
  if (isInterState) {
    const igst = round2(subtotal * (rate / 100));
    return {
      cgst: 0,
      sgst: 0,
      igst: igst,
      total: round2(subtotal + igst)
    };
  } else {
    const halfRate = rate / 2;
    const cgst = round2(subtotal * (halfRate / 100));
    const sgst = round2(subtotal * (halfRate / 100));
    return {
      cgst: cgst,
      sgst: sgst,
      igst: 0,
      total: round2(subtotal + cgst + sgst)
    };
  }
}
