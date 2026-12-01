// Number formatting shared by stats, leaderboard, etc. Auto-imported.

export const formatInt = (n: number) => Math.round(n).toLocaleString('en-US')

/** Decimal places that show `v` with ~2 significant digits (0.00065 → 5, 1.234 → 2). */
export function decimalsFor(v: number): number {
  if (!v) return 0
  if (Math.abs(v) >= 1) return 2
  return Math.min(8, -Math.floor(Math.log10(Math.abs(v))) + 1)
}

/** Fixed-decimals formatter, so a count-up keeps a constant width. */
export const fixedFormatter = (decimals: number) => (n: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

export const formatUsd = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n < 10 ? 2 : 0 })
