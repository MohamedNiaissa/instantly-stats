const compactFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})
const exactFormatter = new Intl.NumberFormat('en-US')
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function formatNumber(n) {
  if (n == null || Number.isNaN(n)) return '0'
  return compactFormatter.format(n)
}

export function formatExact(n) {
  if (n == null || Number.isNaN(n)) return '0'
  return exactFormatter.format(n)
}

export function formatPercent(n) {
  if (n == null || Number.isNaN(n)) return '0%'
  return `${n.toFixed(1)}%`
}

export function formatCurrency(n) {
  if (n == null || Number.isNaN(n)) return '$0'
  return currencyFormatter.format(n)
}

export function rate(numerator, denominator) {
  if (!denominator) return 0
  return (numerator / denominator) * 100
}
