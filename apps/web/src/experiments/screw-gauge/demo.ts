// Demo mode: the table a careful student would write for a wire, or the same
// table with a mistake on purpose. Gauge: pitch 0.5 mm, 50 divisions, the
// circular scale at 47 with the screw closed, so the zero error is −0.03 mm.

export type DemoTable = { gauge: Record<string, string>; rows: Record<string, string>[] };

export function demoTable(mistake: boolean): DemoTable {
  const gauge = { pitch: '0.5', divisions: '50', closed: '47', lc: '0.01', ze: mistake ? '0.03' : '-0.03' };
  const rows = [
    { psr: '0.5', csr: '22', reading: '0.72', corrected: mistake ? '0.69' : '0.75' },
    { psr: '0.5', csr: '23', reading: '0.73', corrected: mistake ? '0.70' : '0.76' },
    { psr: '0.5', csr: '21', reading: '0.71', corrected: mistake ? '0.68' : '0.74' },
    { psr: '0.5', csr: '22', reading: '0.72', corrected: mistake ? '0.69' : '0.75' },
  ];
  return { gauge, rows };
}
