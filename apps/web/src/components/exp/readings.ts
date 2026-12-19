// Typed-in readings (vernier, screw gauge, Ohm's law, ...). Pure, so the
// table's checks are tested without a browser.

export type ReadingColumn = {
  key: string;
  label: string;
  unit: string;
  /** Inclusive limits a sane reading sits in, in the column's own unit. */
  min: number;
  max: number;
};

export type ReadingCheck = { ok: true; value: number } | { ok: false; reason: 'empty' | 'not_number' | 'out_of_range' };

/** Accepts "2.5", " 2,5 " (comma as decimal mark) and "-0.02"; refuses anything else. */
export function parseReading(raw: string, col: Pick<ReadingColumn, 'min' | 'max'>): ReadingCheck {
  const text = raw.trim().replace(',', '.');
  if (text === '') return { ok: false, reason: 'empty' };
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(text)) return { ok: false, reason: 'not_number' };
  const value = Number(text);
  if (value < col.min || value > col.max) return { ok: false, reason: 'out_of_range' };
  return { ok: true, value };
}

/** Rows where every column parsed, as numbers keyed by column; the rest are left out. */
export function completeRows(columns: ReadingColumn[], rows: Record<string, string>[]): Record<string, number>[] {
  const out: Record<string, number>[] = [];
  for (const row of rows) {
    const values: Record<string, number> = {};
    let ok = true;
    for (const col of columns) {
      const check = parseReading(row[col.key] ?? '', col);
      if (!check.ok) {
        ok = false;
        break;
      }
      values[col.key] = check.value;
    }
    if (ok) out.push(values);
  }
  return out;
}
