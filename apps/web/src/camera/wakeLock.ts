// Keeps the screen on during a run. Resolves to a release function; a no-op
// where the Screen Wake Lock API is missing or refused (the run still works).
export async function keepScreenOn(): Promise<() => void> {
  try {
    const sentinel = await navigator.wakeLock?.request('screen');
    return () => void sentinel?.release().catch(() => undefined);
  } catch {
    return () => undefined;
  }
}
