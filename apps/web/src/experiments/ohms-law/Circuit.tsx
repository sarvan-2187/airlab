import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import type { Lang } from '@airlab/contracts';

/** The circuit in textbook symbols. Orange is the wire being measured. */
export function Circuit({ lang = 'en' }: { lang?: Lang }) {
  const name = (x: number, y: number, part: 'cell' | 'key' | 'rheostat' | 'ammeter' | 'voltmeter' | 'wire') => (
    <text x={x} y={y} textAnchor="middle">
      {T(`part.${part}`, lang)}
    </text>
  );
  return (
    <svg className="ohm-circuit" viewBox="0 0 340 216" role="img" aria-label={T('circuit.alt')}>
      <g className="ohm-line">
        <path d="M62 44H24V130H64M76 44H128M172 44H222M278 44H316V130H264M92 130H150" />
        <path d="M62 34V54M76 26V62" />
        <circle cx="136" cy="44" r="8" />
        <circle cx="164" cy="44" r="8" />
        <rect className="ohm-plug" x="144" y="40" width="12" height="8" rx="2" />
        <rect x="222" y="35" width="56" height="18" rx="2" />
        <path d="M226 66 272 22M262 24l10-2-2 10" />
        <circle cx="78" cy="130" r="14" />
        <path d="M150 130V180H192M222 180H264V130" />
        <circle cx="207" cy="180" r="15" />
      </g>
      <path className="ohm-wire" d="M150 130H264" />
      <circle className="ohm-node" cx="150" cy="130" r="3.5" />
      <circle className="ohm-node" cx="264" cy="130" r="3.5" />
      <text x="78" y="135" textAnchor="middle">
        A
      </text>
      <text x="207" y="185" textAnchor="middle">
        V
      </text>
      {name(69, 82, 'cell')}
      {name(150, 72, 'key')}
      {name(250, 84, 'rheostat')}
      {name(78, 164, 'ammeter')}
      {name(207, 118, 'wire')}
      {name(207, 211, 'voltmeter')}
    </svg>
  );
}
