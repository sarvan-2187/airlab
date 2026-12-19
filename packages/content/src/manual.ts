import type { ExperimentId } from '@airlab/contracts';

// The experiments of the NCERT Manual of Higher Secondary Physics Laboratory
// Kit (2018, reprinted 2020), in its order. The Lab home follows this list;
// an experiment AirLab has not built shows as Coming soon. Page numbers and
// the gaps still open are in docs/research/ncert-kit-manual.md.

export type ManualEntry = {
  /** The manual's own number, for example 'E6'. */
  code: string;
  cls: 11 | 12;
  /** Set when AirLab has (or is building) this experiment. */
  id?: ExperimentId;
  title: string;
  line: string;
};

export const MANUAL: readonly ManualEntry[] = [
  { cls: 11, code: 'E1', id: 'vernier', title: 'Vernier calipers', line: 'Diameter, volume, density' },
  { cls: 11, code: 'E2', id: 'screw-gauge', title: 'Screw gauge', line: 'Wire, sheet, lamina' },
  { cls: 11, code: 'E3', title: 'Spherometer', line: 'Radius of curvature' },
  { cls: 11, code: 'E4', title: 'Beam balance', line: 'Mass of two objects' },
  { cls: 11, code: 'E5', title: 'Parallelogram law', line: 'Weight of a block' },
  { cls: 11, code: 'E6', id: 'pendulum', title: 'Simple pendulum', line: 'L–T² graph, g' },
  { cls: 11, code: 'E7', title: 'Friction', line: 'Coefficient of friction' },
  { cls: 11, code: 'E8', title: 'Inclined plane', line: 'Force and sin θ' },
  { cls: 11, code: 'E9', id: 'spring', title: 'Helical spring', line: 'T²–m graph, k' },
  { cls: 11, code: 'E10', title: "Boyle's law", line: 'P–V for air' },
  { cls: 11, code: 'E11', id: 'viscosity', title: 'Viscosity', line: 'Terminal velocity' },
  { cls: 11, code: 'E12', title: 'Cooling curve', line: 'Temperature and time' },
  { cls: 11, code: 'E13', id: 'sonometer', title: 'Sonometer', line: 'Frequency, length, tension' },
  { cls: 11, code: 'E14', id: 'resonance-tube', title: 'Resonance tube', line: 'Speed of sound' },
  { cls: 11, code: 'E15', title: 'Specific heat', line: 'Method of mixtures' },
  { cls: 12, code: 'E1', id: 'ohms-law', title: "Ohm's law", line: 'Resistance per unit length' },
  { cls: 12, code: 'E2', title: 'Metre bridge', line: 'Resistivity of a wire' },
  { cls: 12, code: 'E3', title: 'Resistors in combination', line: 'Series and parallel' },
  { cls: 12, code: 'E4', title: 'Potentiometer', line: 'Compare two cells' },
  { cls: 12, code: 'E5', title: 'Internal resistance', line: 'Potentiometer' },
  { cls: 12, code: 'E6', title: 'Galvanometer', line: 'Half deflection, figure of merit' },
  { cls: 12, code: 'E7', title: 'Ammeter and voltmeter', line: 'From a galvanometer' },
  { cls: 12, code: 'E8', title: 'AC frequency', line: 'Sonometer' },
  { cls: 12, code: 'E9', title: 'Concave mirror', line: 'Focal length from u and v' },
  { cls: 12, code: 'E10', title: 'Convex lens', line: 'Focal length from graphs' },
  { cls: 12, code: 'E11', title: 'Convex mirror', line: 'Focal length' },
  { cls: 12, code: 'E12', title: 'Concave lens', line: 'Focal length' },
  { cls: 12, code: 'E13', title: 'Prism', line: 'Minimum deviation' },
  { cls: 12, code: 'E14', title: 'Refractive index of water', line: 'Mirror or lens' },
  { cls: 12, code: 'E15', title: 'p-n junction diode', line: 'I–V characteristics' },
  { cls: 12, code: 'E16', title: 'Zener diode', line: 'Breakdown voltage' },
  { cls: 12, code: 'E17', title: 'Transistor', line: 'Common emitter gains' },
];

/** The manual's code for an AirLab experiment, or undefined if the manual does not have it. */
export function manualCode(id: ExperimentId): string | undefined {
  return MANUAL.find((m) => m.id === id)?.code;
}
