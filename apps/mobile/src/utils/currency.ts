export function formatCurrency(amount: number | null | undefined, currency: string = 'INR'): string {
  const num = typeof amount === 'number' && !isNaN(amount) ? amount : 0;
  const isINR = !currency || currency === 'INR' || currency === '₹';
  const symbol = isINR ? '₹' : (currency === 'USD' ? '$' : `${currency} `);

  try {
    const formatted = new Intl.NumberFormat(isINR ? 'en-IN' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
    return `${symbol}${formatted}`;
  } catch (e) {
    return `${symbol}${num.toFixed(2)}`;
  }
}
