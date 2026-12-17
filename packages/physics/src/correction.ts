// Large-angle correction (CONTEXT.md section 7). Pure functions, radians inside.

/** Arithmetic-geometric mean of 1 and cos(theta0 / 2), five iterations. */
export function agm(theta0Rad: number): number {
  let a = 1;
  let b = Math.cos(theta0Rad / 2);
  for (let i = 0; i < 5; i++) {
    const next = (a + b) / 2;
    b = Math.sqrt(a * b);
    a = next;
  }
  return a;
}

/** The correction factor: T_small / T_true = AGM, so g_small / g_true = AGM². */
export function agmSquared(theta0Rad: number): number {
  return agm(theta0Rad) ** 2;
}

/** g from the small-angle formula, 4π² L / T². */
export function gFromPeriod(lengthM: number, periodS: number): number {
  return (4 * Math.PI ** 2 * lengthM) / periodS ** 2;
}
