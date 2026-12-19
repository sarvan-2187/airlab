#!/usr/bin/env node
// npm run new-experiment <id>
//
// Creates the folders for one experiment from the catalogue, wired to the
// shared blocks, so it builds and shows as "Coming soon" on day one. Open it
// with ?dev=1 while you build it. See docs/experiment-platform.md.
//
// No dependencies; refuses ids outside the catalogue and folders that exist.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import console from 'node:console';
import process from 'node:process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const id = process.argv[2];

function fail(msg) {
  console.error(`new-experiment: ${msg}`);
  process.exit(1);
}

const catalogue = readFileSync(join(root, 'apps/web/src/experiments/catalog.ts'), 'utf8');
const ids = [...catalogue.matchAll(/id: '([a-z-]+)'/g)].map((m) => m[1]);
if (!id) fail(`give an id: npm run new-experiment <id>\n  one of: ${ids.join(', ')}`);
if (!ids.includes(id)) fail(`"${id}" is not in apps/web/src/experiments/catalog.ts\n  one of: ${ids.join(', ')}`);

const camel = id.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const Pascal = camel[0].toUpperCase() + camel.slice(1);
const CONST = id.toUpperCase().replace(/-/g, '_');

const files = {
  [`packages/physics/src/experiments/${id}/index.ts`]: physics(),
  [`packages/physics/test/experiments/${id}/${id}.test.ts`]: physicsTest(),
  [`packages/content/src/experiments/${id}/index.ts`]: content(),
  [`apps/web/src/experiments/${id}/def.ts`]: def(),
  [`apps/web/src/experiments/${id}/index.ts`]: webIndex(),
  [`apps/web/src/experiments/${id}/App.tsx`]: app(),
  [`apps/web/src/experiments/${id}/demo.ts`]: demo(),
};

const taken = [...new Set(Object.keys(files).map((f) => dirname(f)))].filter((d) => existsSync(join(root, d)));
if (taken.length) fail(`"${id}" already has folders:\n  ${taken.join('\n  ')}`);

for (const [file, text] of Object.entries(files)) {
  mkdirSync(join(root, dirname(file)), { recursive: true });
  writeFileSync(join(root, file), text);
  console.log(`  created ${relative(root, join(root, file))}`);
}
console.log(`
${id} is registered with ready: false, so the Lab home shows it as Coming soon.
  npm run dev -w apps/web -- --host     then open /?dev=1 to work on it
Next: the experiment standard, docs/prompts/experiment-standard.md, phase by phase.`);

// ---------------------------------------------------------------- templates

function physics() {
  return `// ${id}: pure physics, SI units, no DOM. Replace the stub with the board
// method from docs/design/${id}/research.md, test first.
import type { ExpMistake } from '@airlab/contracts';

/** In rule order. The first that fires is the main mistake. */
export type ${Pascal}MistakeId = 'too_few';
export type ${Pascal}Mistake = ExpMistake<${Pascal}MistakeId>;

export type ${Pascal}Result = {
  /** The headline value, SI units. */
  value: number;
  /** ± on value, same unit. */
  error: number;
  readings: number;
  mistakes: ${Pascal}Mistake[];
};

export const ${CONST}_MIN_READINGS = 3;

/** STUB: the mean of the readings. Replace with the real calculation. */
export function analyse${Pascal}(readings: number[]): ${Pascal}Result {
  const n = readings.length;
  const value = n ? readings.reduce((a, b) => a + b, 0) / n : 0;
  const spread = n > 1 ? Math.sqrt(readings.reduce((a, b) => a + (b - value) ** 2, 0) / (n - 1)) : 0;
  const mistakes: ${Pascal}Mistake[] = n < ${CONST}_MIN_READINGS ? [{ id: 'too_few', severity: 'strong', value: n }] : [];
  return { value, error: n > 1 ? spread / Math.sqrt(n) : 0, readings: n, mistakes };
}
`;
}

function physicsTest() {
  return `import { describe, it } from 'vitest';

// Write these before the physics (AGENTS.md: physics changes need tests).
describe('${id}', () => {
  it.todo('gives the textbook value for a worked example from the lab manual');
  it.todo('propagates the reading errors into the ± on the result');
  it.todo('fires each rule, and does not fire it on a clean run');
  it.todo('keeps the rule order: the main mistake is the first that fires');
});
`;
}

function content() {
  return `// ${id}: every word the student reads or hears. English first; the other
// languages need a native speaker's check before ready: true.
// NEEDS NATIVE REVIEW (hi, te, ta, kn).
import type { AgentHooks, Lang, VivaQuestion } from '@airlab/contracts';

const en = {
  title: '${Pascal.replace(/([a-z])([A-Z])/g, '$1 $2')}',
  aim: 'TODO: the aim, worded as the lab manual words it.',
  apparatus: 'TODO: apparatus, comma separated',
  inputLabel: 'Reading',
  inputUnit: 'SI unit',
  inputHint: 'Type a number from 0 to 1000',
  addRow: 'Add a reading',
  demo: 'Try with demo readings',
  analyse: 'Work it out',
  resultLabel: 'Result',
  unit: 'SI unit',
  clean: 'No mistakes found',
  'too_few.title': 'Too few readings',
  'too_few.advice': 'Take at least 3 readings before working it out.',
  formula: 'TODO: the formula in the textbook form',
  'working.mean': 'Mean of the readings',
  'working.error': 'Standard error',
  result: 'TODO: the result sentence, as the board words it',
  precaution1: 'TODO: a precaution from the lab manual',
  error1: 'TODO: a source of error from the lab manual',
  interpretationHint: 'Why did the result come out this way? What would you change?',
  homeSwap: 'TODO',
};

export type ${Pascal}Key = keyof typeof en;
const tables: Record<Lang, Partial<Record<${Pascal}Key, string>>> = { en, hi: {}, te: {}, ta: {}, kn: {} };

/** A string in the student's language, English where it is not written yet. */
export function ${camel}T(key: ${Pascal}Key, lang: Lang = 'en'): string {
  return tables[lang][key] ?? en[key];
}

type Q = Omit<VivaQuestion, 'id' | 'lang'>;
const viva: Record<Lang, Q[]> = {
  en: [
    {
      mistake: 'too_few',
      question: 'Why take several readings, not one?',
      options: ['The mean of several readings is more reliable', 'The teacher asks for it', 'One reading is always wrong'],
      correct: 0,
      reason: 'Random errors partly cancel in the mean.',
    },
    {
      mistake: 'none',
      question: 'TODO: a viva question from research.md',
      options: ['TODO right answer', 'TODO', 'TODO'],
      correct: 0,
      reason: 'TODO',
    },
  ],
  hi: [],
  te: [],
  ta: [],
  kn: [],
};

/** Questions for the main mistake (or 'none'), in the student's language, English if none are written yet. */
export function ${camel}VivaFor(mistake: string, lang: Lang): VivaQuestion[] {
  const bank = viva[lang].length ? viva[lang] : viva.en;
  const used = bank.length === viva[lang].length ? lang : 'en';
  const pick = bank.filter((q) => q.mistake === mistake);
  return (pick.length ? pick : bank).map((q, i) => ({ ...q, id: \`${id}-\${q.mistake}-\${i}\`, lang: used }));
}

/** The parts of the result the agent reads (content does not depend on physics). */
type AgentResult = { value: number; error: number; readings: number; mistakes: ReadonlyArray<{ id: string }> };

export const ${camel}Agent: AgentHooks<AgentResult> = {
  facts: (r) => [
    { key: 'value', label: en.resultLabel, value: r.value, unit: en.unit, digits: 3 },
    { key: 'error', label: 'Uncertainty', value: r.error, unit: en.unit, digits: 3 },
    { key: 'readings', label: 'Readings', value: r.readings, unit: '', digits: 0 },
  ],
  nextSteps: (r) => (r.mistakes[0]?.id === 'too_few' ? [{ id: 'too_few', text: en['too_few.advice'] }] : []),
  theory: () => [],
  apparatus: () => en.apparatus.split(',').map((name) => ({ name: name.trim(), home: en.homeSwap })),
};
`;
}

function def() {
  return `import type { ExperimentDef } from '../types';

/** ready: true only after the ship gate (docs/prompts/experiment-standard.md). */
export const def: ExperimentDef = { id: '${id}', ready: false, load: () => import('./index') };
`;
}

function webIndex() {
  return `import { ${camel}Agent } from '@airlab/content/experiments/${id}';
import type { ExperimentModule } from '../types';
import { App } from './App';

export { App };
export const hooks: ExperimentModule['hooks'] = ${camel}Agent as ExperimentModule['hooks'];
`;
}

function demo() {
  return `// Demo mode: readings a careful student would get, or a mistake on purpose.
// Replace with the simulated apparatus (docs/prompts/experiment-standard.md, demo mode).

export function demoReadings(mistake: boolean): string[] {
  const clean = ['10.2', '10.4', '10.1', '10.3', '10.2'];
  return mistake ? clean.slice(0, 2) : clean;
}
`;
}

function app() {
  return `// ${id}: Setup → Capture → Result → Viva → Record, built from the shared
// blocks. The capture here is a readings table; a camera or microphone
// experiment swaps it for src/sensors (cameraFrames, audioInput, tapPoints).
import { useCallback, useState } from 'react';
import { experimentTitle, labT, t } from '@airlab/content';
import { ${camel}T, ${camel}VivaFor } from '@airlab/content/experiments/${id}';
import type { ${Pascal}Key } from '@airlab/content/experiments/${id}';
import type { ExpRun } from '@airlab/contracts';
import { analyse${Pascal} } from '@airlab/physics/experiments/${id}';
import type { ${Pascal}Result } from '@airlab/physics/experiments/${id}';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { MistakeCard } from '../../components/exp/MistakeCard';
import { ReadingsTable } from '../../components/exp/ReadingsTable';
import { completeRows } from '../../components/exp/readings';
import type { ReadingColumn } from '../../components/exp/readings';
import { RecordPage } from '../../components/exp/RecordPage';
import { ResultHero } from '../../components/exp/ResultHero';
import { VivaRunner } from '../../components/exp/VivaRunner';
import { WorkingSteps } from '../../components/exp/WorkingSteps';
import type { Step } from '../../components/StepStrip';
import { saveExpInterpretation, saveExpRun } from '../../state/expRuns';
import type { ExperimentAppProps } from '../types';
import { demoReadings } from './demo';

type Screen = 'setup' | 'result' | 'viva' | 'record';
type Saved = { id: string; result: ${Pascal}Result; demo: boolean; interpretation: string };

const COLUMNS: ReadingColumn[] = [{ key: 'x', label: ${camel}T('inputLabel'), unit: ${camel}T('inputUnit'), min: 0, max: 1000 }];

export function App({ lang, run, onExit }: ExperimentAppProps) {
  const say = (key: ${Pascal}Key) => ${camel}T(key, lang);
  const [screen, setScreen] = useState<Screen>(run ? 'result' : 'setup');
  const [rows, setRows] = useState<Record<string, string>[]>([{}, {}, {}]);
  const [saved, setSaved] = useState<Saved | null>(
    run ? { id: run.id, result: run.result as ${Pascal}Result, demo: run.demo, interpretation: run.interpretation } : null,
  );

  async function analyse(demo: boolean, input = rows) {
    const values = completeRows(COLUMNS, input).map((r) => r.x ?? 0);
    const result = analyse${Pascal}(values);
    const entry: ExpRun<${Pascal}Result> = {
      id: crypto.randomUUID(),
      experiment: '${id}',
      savedAt: new Date().toISOString(),
      demo,
      lang,
      headline: \`\${result.value.toFixed(2)} \${say('unit')}\`,
      mainMistake: result.mistakes[0]?.id,
      inputs: { readings: values.join(' ') },
      result,
      interpretation: '',
    };
    await saveExpRun(entry);
    setSaved({ id: entry.id, result, demo, interpretation: '' });
    setScreen('result');
  }

  function demo() {
    const values = demoReadings(false).map((x) => ({ x }));
    setRows(values);
    void analyse(true, values);
  }

  const onStep = (s: Step) => setScreen(s);
  const questionsFor = useCallback((l: typeof lang) => ${camel}VivaFor(saved?.result.mistakes[0]?.id ?? 'none', l), [saved]);
  const working = saved
    ? [
        { label: say('working.mean'), line: \`\${saved.result.value.toFixed(3)} \${say('unit')}\` },
        { label: say('working.error'), line: \`± \${saved.result.error.toFixed(3)} \${say('unit')}\` },
      ]
    : [];

  if (screen === 'setup' || !saved) {
    return (
      <ExpScreen
        lang={lang}
        title={experimentTitle('${id}')}
        onBack={onExit}
        dock={
          <>
            <button type="button" className="btn btn-secondary" onClick={demo}>
              {say('demo')}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => void analyse(false)}>
              {say('analyse')}
            </button>
          </>
        }
      >
        <ReadingsTable columns={COLUMNS} rows={rows} onChange={setRows} hint={() => say('inputHint')} addLabel={say('addRow')} />
      </ExpScreen>
    );
  }

  const { result } = saved;
  const main = result.mistakes[0];
  const demoNote = saved.demo ? labT('lab.demo') : undefined;

  if (screen === 'viva') {
    return <VivaRunner lang={lang} questionsFor={questionsFor} onDone={() => setScreen('record')} onBack={() => setScreen('result')} onStep={onStep} />;
  }

  if (screen === 'record') {
    return (
      <ExpScreen lang={lang} title={t('record.title')} step="record" onStep={onStep} onBack={() => setScreen('result')} demoNote={demoNote}>
        <RecordPage
          key={saved.id}
          lang={lang}
          note={saved.interpretation}
          onNote={(text) => void saveExpInterpretation(saved.id, text)}
          hint={say('interpretationHint')}
          content={{
            aim: say('aim'),
            apparatus: say('apparatus').split(','),
            formula: say('formula'),
            table: { head: ['#', \`\${say('inputLabel')} (\${say('inputUnit')})\`], rows: rows.map((r, i) => [String(i + 1), r.x ?? '']) },
            working,
            result: say('result'),
            precautions: [say('precaution1')],
            errors: [say('error1')],
          }}
        />
      </ExpScreen>
    );
  }

  return (
    <ExpScreen
      lang={lang}
      title={t('result.title')}
      step="result"
      onStep={onStep}
      onBack={() => setScreen('setup')}
      demoNote={demoNote}
      dock={
        <>
          <button type="button" className="btn btn-secondary" onClick={() => setScreen('setup')}>
            {labT('lab.again')}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setScreen('viva')}>
            {t('result.toViva')}
          </button>
        </>
      }
    >
      <ResultHero label={say('resultLabel')} value={result.readings ? result.value.toFixed(2) : '–'} error={\`± \${result.error.toFixed(2)}\`} unit={say('unit')} />
      <MistakeCard
        lang={lang}
        cleanText={say('clean')}
        mistake={main ? { title: say(\`\${main.id}.title\` as ${Pascal}Key), severity: main.severity, advice: say(\`\${main.id}.advice\` as ${Pascal}Key) } : null}
      />
      <WorkingSteps steps={working} />
    </ExpScreen>
  );
}
`;
}
