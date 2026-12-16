import { useCallback, useEffect, useRef, useState } from 'react';
import { t } from '@airlab/content';
import type { StringKey } from '@airlab/contracts';
import { createFrameStats } from '../camera/frameStats';
import type { FrameStatsSnapshot } from '../camera/frameStats';
import { cameraErrorKey, openBackCamera, supportsFrameCallback } from '../camera/openBackCamera';

const ANALYSIS_W = 320;
const ANALYSIS_H = 240;
const UI_REFRESH_MS = 250;

type Status = 'idle' | 'starting' | 'running' | 'error';
type TrackInfo = { width: number; height: number; frameRate: number };

const EMPTY: FrameStatsSnapshot = { fps: 0, dropped: 0, msPerFrame: 0, frames: 0 };

/**
 * Developer page: back camera at 640x480, each frame drawn to a 320x240
 * canvas from requestVideoFrameCallback and read back (the same cost the
 * tracker will pay), with live fps, dropped frames and ms per frame.
 */
export function CameraTest() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const callbackRef = useRef<number | null>(null);

  const [status, setStatus] = useState<Status>('idle');
  const [errorKey, setErrorKey] = useState<StringKey | null>(null);
  const [stats, setStats] = useState<FrameStatsSnapshot>(EMPTY);
  const [track, setTrack] = useState<TrackInfo | null>(null);

  const stop = useCallback(() => {
    const video = videoRef.current;
    if (video && callbackRef.current !== null) video.cancelVideoFrameCallback(callbackRef.current);
    callbackRef.current = null;
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    if (video) video.srcObject = null;
    setStatus((s) => (s === 'error' ? s : 'idle'));
  }, []);

  const start = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    if (!supportsFrameCallback()) {
      setErrorKey('camera.unsupported');
      setStatus('error');
      return;
    }
    setErrorKey(null);
    setStatus('starting');
    try {
      const stream = await openBackCamera();
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();

      const settings = stream.getVideoTracks()[0]?.getSettings();
      setTrack({
        width: settings?.width ?? video.videoWidth,
        height: settings?.height ?? video.videoHeight,
        frameRate: settings?.frameRate ?? 0,
      });

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('no 2d context');
      const frameStats = createFrameStats();

      const onFrame = (_now: number, meta: VideoFrameCallbackMetadata) => {
        const t0 = performance.now();
        ctx.drawImage(video, 0, 0, ANALYSIS_W, ANALYSIS_H);
        ctx.getImageData(0, 0, ANALYSIS_W, ANALYSIS_H);
        frameStats.record(meta.mediaTime, meta.presentedFrames, performance.now() - t0);
        callbackRef.current = video.requestVideoFrameCallback(onFrame);
      };
      callbackRef.current = video.requestVideoFrameCallback(onFrame);

      const timer = window.setInterval(() => {
        if (!streamRef.current) {
          window.clearInterval(timer);
          return;
        }
        setStats(frameStats.snapshot());
      }, UI_REFRESH_MS);

      setStatus('running');
    } catch (err) {
      stop();
      setErrorKey(cameraErrorKey(err));
      setStatus('error');
    }
  }, [stop]);

  useEffect(() => stop, [stop]);

  const running = status === 'running';

  return (
    <main>
      <h1>{t('cameraTest.title')}</h1>
      {/* The video stays on screen: Chrome only fires frame callbacks for a video it draws. */}
      <video ref={videoRef} className="frame" playsInline muted />
      <canvas ref={canvasRef} className="analysis" width={ANALYSIS_W} height={ANALYSIS_H} />

      <dl className="stats" aria-live="polite">
        <dt>{t('cameraTest.fps')}</dt>
        <dd>{stats.fps.toFixed(1)}</dd>
        <dt>{t('cameraTest.dropped')}</dt>
        <dd>{stats.dropped}</dd>
        <dt>{t('cameraTest.msPerFrame')}</dt>
        <dd>{stats.msPerFrame.toFixed(1)} ms</dd>
        <dt>{t('cameraTest.frames')}</dt>
        <dd>{stats.frames}</dd>
        <dt>{t('cameraTest.resolution')}</dt>
        <dd>{track ? `${track.width}×${track.height} @ ${Math.round(track.frameRate)}` : '–'}</dd>
      </dl>

      {status === 'starting' && <p>{t('camera.starting')}</p>}
      {status === 'error' && errorKey && (
        <p className="error" role="alert">
          {t(errorKey)}
        </p>
      )}

      {running ? (
        <button type="button" onClick={stop}>
          {t('cameraTest.stop')}
        </button>
      ) : (
        <button type="button" onClick={() => void start()} disabled={status === 'starting'}>
          {status === 'error' ? t('common.retry') : t('cameraTest.start')}
        </button>
      )}
    </main>
  );
}
