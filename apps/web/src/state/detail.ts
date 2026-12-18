// How much each screen shows. Simple keeps to the essentials and puts extra
// figures one tap away; Detailed opens them. Stored on the device only.

export type Detail = 'simple' | 'detailed';
export const DETAILS: readonly Detail[] = ['simple', 'detailed'];
const KEY = 'airlab.detail';

export function loadDetail(): Detail {
  try {
    return localStorage.getItem(KEY) === 'detailed' ? 'detailed' : 'simple';
  } catch {
    return 'simple';
  }
}

export function saveDetail(d: Detail): void {
  try {
    if (d === 'simple') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, d);
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
}
