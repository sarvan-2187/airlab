import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import type { TubeResult, TubeSetup } from '@airlab/physics/experiments/resonance-tube';
import { expectedLengths } from '@airlab/physics/experiments/resonance-tube';
import { Dim, Tube } from './Drawing';
import { cm } from './working';

const TOP = 22;
const HEIGHT = 196;
const NAMES = { 1: 'waves.1', 3: 'waves.3', 5: 'waves.5' } as const;
type Quarters = keyof typeof NAMES;

/** The tube at each loud point, to one scale, with the wave that fits it. */
export function Waves({ result: r, setup }: { result: TubeResult; setup: TubeSetup }) {
  if (r.l1 === null || r.v === null) return null;
  const skipped = r.mistakes.find((m) => m.skipped)?.skipped;
  const tubes: Array<[lengthM: number, quarters: Quarters]> = [[r.l1, skipped === 'first' ? 3 : 1]];
  if (r.l2 !== null) tubes.push([r.l2, skipped ? 5 : 3]);
  const scale = Math.min(3.3, (HEIGHT - 12) / (Math.max(r.l1, r.l2 ?? 0) * 100));
  const [first, second] = expectedLengths(setup);
  const text = skipped ? T(`waves.${skipped}`, 'en', { l: ((skipped === 'first' ? first : second) * 100).toFixed(0) }) : T(r.l2 === null ? 'waves.one' : 'waves.text');
  return (
    <section className="scard no-print">
      <h2 className="card-title">{T(r.l2 === null ? 'waves.titleOne' : 'waves.title')}</h2>
      <svg viewBox="0 0 340 246" className="rt-draw" role="img" aria-label={T('waves.alt')}>
        {tubes.map(([l, quarters], i) => {
          const x = r.l2 === null ? 128 : 52 + i * 152;
          return (
            <g key={i}>
              <Tube x={x} top={TOP} cm={l * 100} scale={scale} height={HEIGHT} width={38} quarters={quarters} endCm={r.expectedEndM * 100} />
              <Dim x={x + 54} from={TOP} to={TOP + l * 100 * scale}>
                {cm(l)} cm
              </Dim>
              <text x={x + 19} y={TOP + HEIGHT + 20} textAnchor="middle">
                {T(NAMES[quarters])}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text">{text}</p>
    </section>
  );
}
