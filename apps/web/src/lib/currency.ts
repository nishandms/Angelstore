/**
 * Formats monetary amounts with proper currency symbol and locale numbering.
 * Default is Indian Rupee (INR / ₹) with Indian numbering format (e.g. ₹1,299.00).
 */
export function formatCurrency(amount: number = 0, currency: string = 'INR'): string {
  const isINR = currency === 'INR' || currency === '₹' || !currency;
  const symbol = isINR ? '₹' : (currency === 'USD' ? '$' : `${currency} `);
  const formattedNumber = Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${symbol}${formattedNumber}`;
}
