export type Liquid = 'glycerine' | 'castor' | 'honey' | 'custom';

// Segur & Oberstar (1951), Table V. Rows in mass %, columns 10, 20, 30, 40 °C.
// Divide by 1000 once to convert centipoise to Pa s.
const purity = [95, 97, 98, 99, 100];
const cp = [
  [1270, 523, 237, 121],
  [1950, 765, 340, 166],
  [2460, 939, 409, 196],
  [3090, 1150, 500, 235],
  [3900, 1412, 612, 284],
];
function blend(a: number, b: number, fraction: number) {
  if (fraction === 0) return a;
  if (fraction === 1) return b;
  return a * (b / a) ** fraction;
}
export function tableEta(liquid: Liquid, purityPct: number, tempC: number): number | null {
  // Research S8 only supports an approximate midpoint at 20 °C and a point at 27 °C.
  if (liquid === 'castor') return tempC >= 20 && tempC <= 27
    ? blend((.95 + 1.1) / 2, .65, (tempC - 20) / 7) : null;
  if (liquid !== 'glycerine' || !(purityPct >= 95 && purityPct <= 100 && tempC >= 10 && tempC <= 40)) return null;
  const hi = purity.findIndex((p, i) => i > 0 && p >= purityPct);
  const lo = hi - 1;
  const col = Math.min(2, Math.floor(tempC / 10) - 1);
  const atTemp = (row: number[]) => blend(row[col]!, row[col + 1]!, tempC / 10 - 1 - col);
  return blend(atTemp(cp[lo]!), atTemp(cp[hi]!), (purityPct - purity[lo]!) / (purity[hi]! - purity[lo]!)) / 1000;
}
