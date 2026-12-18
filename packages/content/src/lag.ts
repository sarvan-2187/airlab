/** The line under the swing chart: how far the real bob fell behind the ideal one. Numbers in, English out. */
export function idealLagLine(swings: number, lagS: number): string {
  const s = Math.abs(lagS).toFixed(2);
  return lagS >= 0
    ? `After ${swings} swings your bob was ${s} s behind the ideal one. Wide swings and the real string make it slower.`
    : `After ${swings} swings your bob was ${s} s ahead of the ideal one. Check the length you typed.`;
}
