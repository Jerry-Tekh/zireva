export const currency = import.meta.env.VITE_CURRENCY || 'NGN';
export const minorUnitLabel = currency === 'NGN' ? 'Price (kobo)' : 'Price (minor units)';

export function money(minorUnits) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(minorUnits ?? 0) / 100);
}

export function compactMoney(minorUnits) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(Number(minorUnits ?? 0) / 100);
}
