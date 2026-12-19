// Demo mode: readings a careful student would get, or a mistake on purpose.
// Replace with the simulated apparatus (docs/prompts/experiment-standard.md, demo mode).

export function demoReadings(mistake: boolean): string[] {
  const clean = ['10.2', '10.4', '10.1', '10.3', '10.2'];
  return mistake ? clean.slice(0, 2) : clean;
}
