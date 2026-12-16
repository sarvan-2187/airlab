// Rolling camera statistics for the camera test page and, later, the live
// run: frame rate from media time, dropped frames from presentedFrames gaps,
// and average processing time per frame.

export type FrameStatsSnapshot = {
  fps: number;        // frames per second over the last window, from media time
  dropped: number;    // frames the browser presented but we never saw
  msPerFrame: number; // mean processing time over the last 30 frames
  frames: number;     // frames processed since start
};

export type FrameStats = {
  record(mediaTimeS: number, presentedFrames: number, processingMs: number): void;
  snapshot(): FrameStatsSnapshot;
};

export function createFrameStats(windowS = 1, msSamples = 30): FrameStats {
  const times: number[] = [];
  const costs: number[] = [];
  let lastPresented: number | null = null;
  let dropped = 0;
  let frames = 0;

  return {
    record(mediaTimeS, presentedFrames, processingMs) {
      frames += 1;
      if (lastPresented !== null && presentedFrames > lastPresented + 1) {
        dropped += presentedFrames - lastPresented - 1;
      }
      lastPresented = presentedFrames;

      times.push(mediaTimeS);
      while (times.length > 1 && mediaTimeS - times[0]! > windowS) times.shift();

      costs.push(processingMs);
      if (costs.length > msSamples) costs.shift();
    },
    snapshot() {
      const span = times.length > 1 ? times[times.length - 1]! - times[0]! : 0;
      const fps = span > 0 ? (times.length - 1) / span : 0;
      const msPerFrame = costs.length > 0 ? costs.reduce((a, b) => a + b, 0) / costs.length : 0;
      return { fps, dropped, msPerFrame, frames };
    },
  };
}
