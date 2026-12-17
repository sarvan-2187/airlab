/** The blue band with its wave, behind the top of the reading screens. */
export function Band({ heightPx = 300 }: { heightPx?: number }) {
  return (
    <div className="band" style={{ ['--band-h' as string]: `${heightPx}px` }} aria-hidden="true">
      <svg viewBox="0 0 390 120" preserveAspectRatio="none">
        <path d="M0 64C70 28 140 22 210 46s130 36 180 8v66H0Z" />
      </svg>
    </div>
  );
}
