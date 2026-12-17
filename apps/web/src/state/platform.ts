type CapacitorGlobal = { Capacitor?: { isNativePlatform?(): boolean } };

/** True inside the Capacitor Android app, which ships its own files and needs no service worker. */
export function isNativeApp(): boolean {
  return (globalThis as CapacitorGlobal).Capacitor?.isNativePlatform?.() === true;
}
