export function formatINR(n) {
  if (typeof n !== 'number') return "₹0.00";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
}

export function formatINRCompact(n) {
  if (typeof n !== 'number') return "₹0";
  if (n >= 10000000) {
    return `₹${(n / 10000000).toFixed(1).replace(/\.0$/, "")}Cr`;
  }
  if (n >= 100000) {
    return `₹${(n / 100000).toFixed(1).replace(/\.0$/, "")}L`;
  }
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}
