import type { ExperimentId } from '@airlab/contracts';
import type { ReactElement } from 'react';

// One drawing per experiment, on a 40-unit grid; the orange part is the thing being measured.
const O = '#ff7a1a';

const ICONS: Record<ExperimentId, ReactElement> = {
  pendulum: (<><path d="M6 5h28M20 5l6 18" /><circle cx="27" cy="27" r="5" fill={O} stroke="none" /></>),
  spring: (<><path d="M10 5h20M20 5v3l-6 2 12 3-12 3 12 3-6 2v2" strokeLinejoin="round" /><rect x="14" y="26" width="12" height="10" rx="2" fill={O} stroke="none" /></>),
  sonometer: (<><rect x="5" y="24" width="30" height="10" rx="2" /><path d="M5 20h30M11 24l2-4 2 4M25 24l2-4 2 4" /><path d="M15 20q5-6 10 0" stroke={O} /></>),
  'resonance-tube': (<><path d="M15 12v24h10V12" /><rect x="16" y="26" width="8" height="9" fill={O} stroke="none" /><path d="M17 4v5h6V4M20 9v3" /></>),
  viscosity: (<><path d="M12 6v28a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6" /><circle cx="20" cy="14" r="3" fill={O} stroke="none" /><path d="M20 21v8M17 26l3 3 3-3" strokeWidth="1.8" /></>),
  vernier: (<><path d="M4 10h32v6H4zM7 16v14l4-6v-8M17 16v14l4-6v-8" /><path d="M25 10v3M29 10v3M33 10v3" stroke={O} /></>),
  'screw-gauge': (<><path d="M8 10v14a6 6 0 0 0 6 6h4M8 10h6M14 18h8" /><rect x="22" y="14" width="12" height="8" rx="1.5" fill={O} stroke="none" /></>),
  'ohms-law': (<><path d="M4 20h6l2-5 3 10 3-10 3 10 3-10 2 5h4" strokeLinejoin="round" /><circle cx="33" cy="20" r="4" fill={O} stroke="none" /></>),
  'tangent-galvanometer': (<><circle cx="20" cy="20" r="14" /><circle cx="20" cy="20" r="6" /><path d="M17 23l6-6" stroke={O} strokeWidth="3" /></>),
  emi: (<><path d="M20 8c-6 0-6 6 0 6s6 6 0 6-6 6 0 6M28 20h8" /><rect x="4" y="15" width="10" height="10" rx="1.5" fill={O} stroke="none" /></>),
};

// Manual experiments AirLab has not built yet, keyed `${class}-${code}`. Same grid and colour rule.
const MANUAL_ICONS: Record<string, ReactElement> = {
  '11-E3': (<><path d="M5 33q15-9 30 0" stroke={O} /><path d="M10 29l4-15h12l4 15M20 5v24" /></>), // spherometer
  '11-E4': (<><path d="M20 6v26M13 34h14M5 11h30M8 11v8M32 11v8M3 19h10M27 19h10" /><rect x="29.5" y="13" width="5" height="5" rx="1" fill={O} stroke="none" /></>), // beam balance
  '11-E5': (<><path d="M6 32l10-22h18L24 32z" strokeLinejoin="round" /><path d="M6 32L34 10" stroke={O} /></>), // parallelogram law
  '11-E7': (<><path d="M4 31h32M24 25h11M31 21l4 4-4 4" /><rect x="10" y="20" width="12" height="10" rx="1.5" fill={O} stroke="none" /></>), // friction
  '11-E8': (<><path d="M4 32h32L4 12z" strokeLinejoin="round" /><path d="M14 18.3l8 5 3.7-6-8-5z" fill={O} stroke="none" /></>), // inclined plane
  '11-E10': (<><path d="M10 8v26h20V8M10 17h20M20 17V4" /><rect x="11" y="18.5" width="18" height="14.5" fill={O} stroke="none" /></>), // Boyle's law
  '11-E12': (<><path d="M6 5v29h29" /><path d="M9 9q6 18 25 21" stroke={O} /></>), // cooling curve
  '11-E15': (<><path d="M9 14v18a3 3 0 0 0 3 3h16a3 3 0 0 0 3-3V14M26 6v25" /><rect x="13" y="22" width="8" height="8" rx="1.5" fill={O} stroke="none" /></>), // specific heat
  '12-E2': (<><path d="M4 30h32M4 30V18h9M36 30V18h-9M13 18l2-4 2 8 2-8 2 8 2-8 2 8 1-4h1" strokeLinejoin="round" /><path d="M24 30l-3-6h6z" fill={O} stroke="none" /></>), // metre bridge
  '12-E3': (<><path d="M4 13h8l2-3 2 6 2-6 2 6 2-6 2 3h12M12 13v14M28 13v14" strokeLinejoin="round" /><path d="M12 27l2-3 2 6 2-6 2 6 2-6 2 3h4" stroke={O} strokeLinejoin="round" /></>), // resistors in combination
  '12-E4': (<><path d="M4 30h32M4 30V16h10M18 16h18v14M14 11v10M18 13v6" /><path d="M24 30l-3-6h6z" fill={O} stroke="none" /></>), // potentiometer
  '12-E5': (<><path d="M4 20h10M26 20h10M14 12v16M18 15v10" /><path d="M18 20h2l1-3 2 6 2-6 1 3" stroke={O} strokeLinejoin="round" /></>), // internal resistance
  '12-E6': (<><path d="M7 29a13 13 0 0 1 26 0M5 29h30" /><path d="M20 29l7-12" stroke={O} /></>), // galvanometer
  '12-E7': (<><circle cx="20" cy="17" r="12" /><path d="M15 23l5-12 5 12M17 19h6" /><path d="M8 35h4l1-2 2 4 2-4 2 4 2-4 2 4 1-2h4" stroke={O} strokeLinejoin="round" /></>), // ammeter and voltmeter
  '12-E8': (<><path d="M4 32h32M8 32v-5h24v5" /><path d="M6 15q3.5-8 7 0t7 0t7 0t7 0" stroke={O} /></>), // AC frequency
  '12-E9': (<><path d="M14 5q-8 15 0 30M36 12H17M36 28H17" /><path d="M17 12l12 8M17 28l12-8" stroke={O} /></>), // concave mirror
  '12-E10': (<><path d="M20 5q8 15 0 30q-8-15 0-30z" /><path d="M3 13h17l15 7M3 27h17l15-7" stroke={O} /></>), // convex lens
  '12-E11': (<><path d="M14 5q8 15 0 30M36 13H19M36 27H19" /><path d="M19 13l15-7M19 27l15 7" stroke={O} /></>), // convex mirror
  '12-E12': (<><path d="M14 5h12q-6 15 0 30H14q6-15 0-30z" strokeLinejoin="round" /><path d="M3 14h17l15-6M3 26h17l15 6" stroke={O} /></>), // concave lens
  '12-E13': (<><path d="M20 6l14 26H6z" strokeLinejoin="round" /><path d="M2 24l13-4" /><path d="M26 19l12 1M26 19l12 6" stroke={O} /></>), // prism
  '12-E14': (<><path d="M10 10v22a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V10M16 4l4 16 2 12" /><path d="M11 20h18" stroke={O} /></>), // refractive index of water
  '12-E15': (<><path d="M4 20h10M26 20h10M26 12v16" /><path d="M14 12v16l12-8z" fill={O} stroke={O} strokeLinejoin="round" /></>), // p-n junction diode
  '12-E16': (<><path d="M4 20h10M26 20h10M23 10l3 2v16l3 2" /><path d="M14 12v16l12-8z" fill={O} stroke={O} strokeLinejoin="round" /></>), // Zener diode
  '12-E17': (<><circle cx="20" cy="20" r="14" /><path d="M6 20h9M15 12v16M15 16l10-7V4M15 24l10 7v5" /><path d="M20 31l5 0-2-4" stroke={O} strokeLinejoin="round" /></>), // transistor
};

/** A plain flask, for any manual experiment without its own drawing. */
const FLASK = (<><path d="M16 6h8M17 6v10L9 31a3 3 0 0 0 2.7 4h16.6A3 3 0 0 0 31 31L23 16V6" strokeLinejoin="round" /><path d="M13 26h14" /></>);

function Icon({ children, className }: { children: ReactElement; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

export function ExpIcon({ id, className }: { id: ExperimentId; className?: string }) {
  return <Icon className={className}>{ICONS[id]}</Icon>;
}

/** Icon for a kit manual experiment AirLab has not built, by class and code (for example 12, 'E13'). */
export function ManualIcon({ cls, code, className }: { cls: 11 | 12; code: string; className?: string }) {
  return <Icon className={className}>{MANUAL_ICONS[`${cls}-${code}`] ?? FLASK}</Icon>;
}
