/** A ± figure to 2 decimals, rounded up as error bounds are, and never shown as 0.00. */
export function plusMinus(u: number): string {
  return Math.max(0.01, Math.ceil(u * 100 - 1e-9) / 100).toFixed(2);
}

/** A signed change, e.g. "+0.70". */
export function signed(v: number): string {
  return `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`;
}
