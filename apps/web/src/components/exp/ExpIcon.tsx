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

export function ExpIcon({ id, className }: { id: ExperimentId; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" focusable="false">
      {ICONS[id]}
    </svg>
  );
}
