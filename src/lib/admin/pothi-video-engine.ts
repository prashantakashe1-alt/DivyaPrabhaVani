import {
  pickSupportedVideoMimeType,
  type VideoAudioPresetId,
  type VideoExportProgress,
  type VideoExportResult,
} from "@/lib/admin/short-video-engine";
import { THEME_PALETTES, type PosterThemeId } from "@/lib/admin/social-poster-canvas";

export type PothiTransitionStyle = "page-flip" | "slide";
export type PothiVideoQuality = "whatsapp-compact" | "hd-social";

export interface PothiVideoConfig {
  secondsPerPage: number; // e.g., 6, 8, 10, 12
  coverDurationSec?: number; // e.g., 3s when Page 0 is a dedicated Cover Page
  transitionSec: number; // e.g., 0.85
  transitionStyle: PothiTransitionStyle;
  audioPreset: VideoAudioPresetId;
  uploadedAudioUrl?: string;
  themeId: PosterThemeId;
  showProgressBar: boolean;
  quality?: PothiVideoQuality;
}

export const POTHI_VIDEO_FPS = 30;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function getSlideDurations(pageCount: number, config: PothiVideoConfig): number[] {
  if (pageCount <= 0) return [];
  const perPage = Math.max(2, config.secondsPerPage);
  if (config.coverDurationSec && config.coverDurationSec > 0 && pageCount > 1) {
    return [
      Math.max(2, config.coverDurationSec),
      ...Array.from({ length: pageCount - 1 }, () => perPage),
    ];
  }
  return Array.from({ length: pageCount }, () => perPage);
}

export function getPothiTotalDuration(pageCount: number, config: PothiVideoConfig): number {
  return getSlideDurations(pageCount, config).reduce((a, b) => a + b, 0);
}

/**
 * Renders a single video frame at `timeSec` for a continuous multi-page Pothi
 * with realistic book page-turn or smooth horizontal slide transition + reading progress bar.
 */
export function renderPothiVideoFrameAtTime(
  ctx: CanvasRenderingContext2D,
  pageCanvases: HTMLCanvasElement[],
  config: PothiVideoConfig,
  timeSec: number
): void {
  const count = pageCanvases.length;
  if (count === 0) return;

  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const theme = THEME_PALETTES[config.themeId] ?? THEME_PALETTES["pothi-cream"];

  const durations = getSlideDurations(count, config);
  const totalSec = durations.reduce((a, b) => a + b, 0);
  const clampedT = Math.max(0, Math.min(totalSec - 0.001, timeSec));

  let pageIdx = 0;
  let acc = 0;
  for (let i = 0; i < count; i++) {
    if (clampedT < acc + durations[i] || i === count - 1) {
      pageIdx = i;
      break;
    }
    acc += durations[i];
  }
  const slideDur = durations[pageIdx];
  const transDur = Math.min(config.transitionSec, slideDur * 0.35);
  const localT = clampedT - acc;
  const holdDur = slideDur - transDur;

  const currentCanvas = pageCanvases[pageIdx];
  const hasNext = pageIdx < count - 1;
  const inTransition = hasNext && localT > holdDur;

  ctx.clearRect(0, 0, W, H);

  if (!inTransition) {
    // Keep reading frames pixel-still (no micro-zoom) so H.264/VP9 inter-frame compression
    // preserves 100% crisp 1080p photo & Devanagari text sharpness at tiny WhatsApp file sizes!
    ctx.drawImage(currentCanvas, 0, 0, W, H);
  } else {
    const nextCanvas = pageCanvases[pageIdx + 1];
    const rawP = clamp01((localT - holdDur) / Math.max(0.05, transDur));
    const e = easeInOutCubic(rawP);

    if (config.transitionStyle === "page-flip") {
      // 1. Next page sits underneath with a subtle shadow receding as the top page peels away
      ctx.drawImage(nextCanvas, 0, 0, W, H);
      const revealX = W * (1 - e);

      // Soft warm cast shadow on the newly revealed next page
      const shadowW = Math.min(W * 0.16, 140) * Math.sin(rawP * Math.PI);
      if (shadowW > 2) {
        const sGrad = ctx.createLinearGradient(revealX, 0, revealX + shadowW, 0);
        sGrad.addColorStop(0, "rgba(36, 27, 21, 0.36)");
        sGrad.addColorStop(0.5, "rgba(36, 27, 21, 0.12)");
        sGrad.addColorStop(1, "rgba(36, 27, 21, 0)");
        ctx.fillStyle = sGrad;
        ctx.fillRect(revealX, 0, shadowW, H);
      }

      // 2. Current page peels / folds cleanly toward the left spine
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, revealX, H);
      ctx.clip();
      // Slight horizontal compression gives authentic book-turn perspective
      const squeeze = 1 - e * 0.12;
      ctx.drawImage(currentCanvas, 0, 0, W * squeeze, H);
      ctx.restore();

      // 3. Curled paper back-edge highlight along the turning crease
      const curlW = Math.max(10, Math.min(68, W * 0.055 * Math.sin(rawP * Math.PI)));
      if (revealX > 4 && revealX < W - 4) {
        const curlGrad = ctx.createLinearGradient(revealX - curlW, 0, revealX, 0);
        curlGrad.addColorStop(0, "rgba(250, 246, 238, 0)");
        curlGrad.addColorStop(0.55, "rgba(242, 209, 138, 0.38)");
        curlGrad.addColorStop(0.88, "rgba(255, 253, 248, 0.78)");
        curlGrad.addColorStop(1, "rgba(178, 130, 40, 0.55)");
        ctx.fillStyle = curlGrad;
        ctx.fillRect(revealX - curlW, 0, curlW, H);
      }
    } else {
      // Smooth continuous horizontal slide
      const offsetX = Math.round(W * e);
      ctx.drawImage(currentCanvas, -offsetX, 0, W, H);
      ctx.drawImage(nextCanvas, W - offsetX, 0, W, H);
    }
  }

  // Subtle Reading Progress Bar at the very bottom edge (shows time until next page turns)
  if (config.showProgressBar) {
    const barH = Math.max(8, Math.round(H * 0.0055));
    const barY = H - barH;
    const overallProgress = clamp01(clampedT / Math.max(0.1, totalSec));

    ctx.fillStyle = "rgba(36, 27, 21, 0.22)";
    ctx.fillRect(0, barY, W, barH);

    ctx.fillStyle = theme.outerBorder;
    ctx.fillRect(0, barY, Math.round(W * overallProgress), barH);

    // Subtle page tick marks along the progress bar
    ctx.fillStyle = "rgba(255, 253, 248, 0.75)";
    for (let i = 1; i < count; i++) {
      const tx = Math.round((W * i) / count);
      ctx.fillRect(tx - 1, barY, 2, barH);
    }
  }
}

function renderPothiSynthBuffer(
  audioCtx: AudioContext,
  preset: VideoAudioPresetId,
  totalSec: number,
  pageCount: number,
  secondsPerPage: number
): AudioBuffer | null {
  if (preset === "silent") return null;
  const sr = audioCtx.sampleRate;
  const length = Math.ceil(totalSec * sr);
  const buffer = audioCtx.createBuffer(2, length, sr);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  // Bell strike times: opening at 0.1s, gentle soft chime at each page turn, closing chime near end
  const turnTimes: number[] = [];
  for (let i = 1; i < pageCount; i++) {
    turnTimes.push(i * secondsPerPage - 0.15);
  }
  const closingTime = Math.max(0.5, totalSec - 1.4);

  for (let i = 0; i < length; i++) {
    const t = i / sr;
    const globalIn = Math.min(1, t / 0.25);
    const globalOut = Math.min(1, Math.max(0, totalSec - t) / 0.55);
    let sample = 0;

    // Gentle Sa-Pa Tanpura resonance throughout
    const sa = Math.sin(2 * Math.PI * 130.81 * t) * 0.13;
    const sa2 = Math.sin(2 * Math.PI * 261.63 * t) * 0.07;
    const pa = Math.sin(2 * Math.PI * 196.0 * t) * 0.07;
    sample += (sa + sa2 + pa) * (preset === "tanpura-calm" ? 1.0 : 0.72);

    if (preset === "bell-drone") {
      // Opening temple bell
      if (t >= 0.08 && t <= 2.4) {
        const dt = t - 0.08;
        const env = Math.min(1, dt / 0.015) * Math.exp(-dt * 1.4);
        sample +=
          (Math.sin(2 * Math.PI * 523.25 * dt) * 0.3 +
            Math.sin(2 * Math.PI * 1046.5 * dt) * 0.14 * Math.exp(-dt * 1.9)) *
          env;
      }

      // Soft brass chime on each page turn
      for (const turnT of turnTimes) {
        if (t >= turnT && t <= turnT + 1.1) {
          const dt = t - turnT;
          const env = Math.min(1, dt / 0.012) * Math.exp(-dt * 3.1);
          sample += Math.sin(2 * Math.PI * 659.25 * dt) * 0.13 * env;
        }
      }

      // Closing bell
      if (t >= closingTime && t <= closingTime + 1.8) {
        const dt = t - closingTime;
        const env = Math.min(1, dt / 0.02) * Math.exp(-dt * 1.5);
        sample +=
          (Math.sin(2 * Math.PI * 587.33 * dt) * 0.25 +
            Math.sin(2 * Math.PI * 1174.66 * dt) * 0.1 * Math.exp(-dt * 2.0)) *
          env;
      }
    }

    const clamped = Math.max(-0.92, Math.min(0.92, sample * globalIn * globalOut));
    left[i] = clamped;
    right[i] = clamped;
  }

  return buffer;
}

/**
 * Exports all rendered Pothi page canvases into a single continuous MP4/WebM page-turn video.
 */
export async function exportPothiPageTurnVideo(
  pageCanvases: HTMLCanvasElement[],
  config: PothiVideoConfig,
  onProgress?: (progress: VideoExportProgress) => void,
  signal?: AbortSignal
): Promise<VideoExportResult> {
  if (pageCanvases.length === 0) {
    throw new Error("कोई पृष्ठ तैयार नहीं है।");
  }

  const totalSec = getPothiTotalDuration(pageCanvases.length, config);
  onProgress?.({ phase: "preparing", percent: 4, elapsedSec: 0, totalSec });

  const quality: PothiVideoQuality = config.quality ?? "whatsapp-compact";
  const isCompact = quality === "whatsapp-compact";

  const srcW = pageCanvases[0].width;
  const srcH = pageCanvases[0].height;
  // Keep full native 1080p resolution (no blurry downscale!).
  // Because reading frames are pixel-still (zero micro-zoom), H.264/VP9 inter-frame compression
  // achieves razor-sharp photo & text quality at ~2.5–3.8 MB total file size.
  const W = Math.round(srcW / 2) * 2;
  const H = Math.round(srcH / 2) * 2;
  const targetFps = isCompact ? 18 : 24;
  const audioBitsPerSecond = isCompact ? 64_000 : 96_000;
  const videoBitsPerSecond = isCompact ? 850_000 : 2_200_000;

  // Snapshot every rendered page canvas at target export resolution
  const snapshots: HTMLCanvasElement[] = pageCanvases.map((src) => {
    const snap = document.createElement("canvas");
    snap.width = W;
    snap.height = H;
    const sCtx = snap.getContext("2d");
    if (sCtx) {
      sCtx.imageSmoothingEnabled = true;
      sCtx.imageSmoothingQuality = "high";
      sCtx.drawImage(src, 0, 0, W, H);
    }
    return snap;
  });

  const outCanvas = document.createElement("canvas");
  outCanvas.width = W;
  outCanvas.height = H;
  // Mount invisibly in DOM during recording so Chromium's compositor always flushes captureStream frames
  outCanvas.style.position = "fixed";
  outCanvas.style.left = "-99999px";
  outCanvas.style.top = "0";
  outCanvas.style.width = "1px";
  outCanvas.style.height = "1px";
  outCanvas.style.opacity = "0.001";
  outCanvas.style.pointerEvents = "none";
  document.body.appendChild(outCanvas);

  const ctx = outCanvas.getContext("2d");
  if (!ctx) {
    outCanvas.remove();
    throw new Error("Canvas 2D context उपलब्ध नहीं है।");
  }

  // Draw initial frame before starting MediaRecorder
  renderPothiVideoFrameAtTime(ctx, snapshots, config, 0);

  const audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") {
    await audioCtx.resume().catch(() => {});
  }
  const dest = audioCtx.createMediaStreamDestination();
  const stopCallbacks: Array<() => void> = [];

  try {
    const synthBuf = renderPothiSynthBuffer(
      audioCtx,
      config.audioPreset,
      totalSec,
      snapshots.length,
      config.secondsPerPage
    );
    if (synthBuf) {
      const synthSrc = audioCtx.createBufferSource();
      synthSrc.buffer = synthBuf;
      synthSrc.connect(dest);
      synthSrc.start(audioCtx.currentTime);
      stopCallbacks.push(() => {
        try {
          synthSrc.stop();
        } catch {
          // ignore
        }
      });
    }

    if (config.uploadedAudioUrl) {
      try {
        const resp = await fetch(config.uploadedAudioUrl);
        const arr = await resp.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(arr);
        const userSrc = audioCtx.createBufferSource();
        userSrc.buffer = decoded;
        userSrc.loop = decoded.duration < totalSec;
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.88, audioCtx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.88, audioCtx.currentTime + Math.max(0.5, totalSec - 0.5));
        gain.gain.linearRampToValueAtTime(0.0, audioCtx.currentTime + totalSec);
        userSrc.connect(gain);
        gain.connect(dest);
        userSrc.start(audioCtx.currentTime);
        stopCallbacks.push(() => {
          try {
            userSrc.stop();
          } catch {
            // ignore
          }
        });
      } catch {
        // ignore broken optional audio
      }
    }

    const canvasStream = outCanvas.captureStream(targetFps);
    const videoTrack = canvasStream.getVideoTracks()[0] as
      | (MediaStreamTrack & { requestFrame?: () => void })
      | undefined;
    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...dest.stream.getAudioTracks(),
    ]);

    const { mimeType, extension } = pickSupportedVideoMimeType();
    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond,
      audioBitsPerSecond,
    });

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const recordedPromise = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
      recorder.onerror = () => reject(new Error("पोथी वीडियो रिकॉर्डिंग विफल रही।"));
    });

    recorder.start(250);
    const startMs = performance.now();
    const frameIntervalMs = Math.max(16, Math.round(1000 / targetFps));

    // Use timer-driven loop (instead of rAF alone) so page turns still render reliably
    // even if the user switches tabs/windows while exporting.
    await new Promise<void>((resolve, reject) => {
      const timerId = window.setInterval(() => {
        if (signal?.aborted) {
          window.clearInterval(timerId);
          reject(new Error("वीडियो निर्माण रद्द किया गया।"));
          return;
        }
        const elapsedSec = (performance.now() - startMs) / 1000;
        const clampedT = Math.min(totalSec, elapsedSec);

        renderPothiVideoFrameAtTime(ctx, snapshots, config, clampedT);
        videoTrack?.requestFrame?.();

        onProgress?.({
          phase: "recording",
          percent: Math.min(96, Math.round(5 + (clampedT / totalSec) * 91)),
          elapsedSec: clampedT,
          totalSec,
        });

        if (elapsedSec >= totalSec) {
          window.clearInterval(timerId);
          renderPothiVideoFrameAtTime(ctx, snapshots, config, Math.max(0, totalSec - 0.01));
          videoTrack?.requestFrame?.();
          window.setTimeout(resolve, 120);
        }
      }, frameIntervalMs);
    });

    onProgress?.({ phase: "finalizing", percent: 98, elapsedSec: totalSec, totalSec });
    if (recorder.state !== "inactive") {
      try {
        recorder.requestData();
      } catch {
        // ignore if unsupported
      }
      recorder.stop();
    }
    const blob = await recordedPromise;
    return { blob, mimeType, extension, durationSec: totalSec };
  } finally {
    for (const stop of stopCallbacks) stop();
    outCanvas.remove();
    await audioCtx.close().catch(() => {});
  }
}

/**
 * Plays devotional preview audio during live page-turn preview in the studio.
 */
export function startPothiPreviewAudio(
  config: PothiVideoConfig,
  pageCount: number
): { stop: () => void } {
  if (typeof window === "undefined" || pageCount === 0) return { stop: () => {} };
  const totalSec = getPothiTotalDuration(pageCount, config);
  const audioCtx = new AudioContext();
  const stoppers: Array<() => void> = [];

  const synthBuf = renderPothiSynthBuffer(
    audioCtx,
    config.audioPreset,
    totalSec,
    pageCount,
    config.secondsPerPage
  );
  if (synthBuf) {
    const src = audioCtx.createBufferSource();
    src.buffer = synthBuf;
    src.connect(audioCtx.destination);
    src.start(audioCtx.currentTime);
    stoppers.push(() => {
      try {
        src.stop();
      } catch {
        // ignore
      }
    });
  }

  if (config.uploadedAudioUrl) {
    fetch(config.uploadedAudioUrl)
      .then((r) => r.arrayBuffer())
      .then((arr) => audioCtx.decodeAudioData(arr))
      .then((decoded) => {
        if (audioCtx.state === "closed") return;
        const src = audioCtx.createBufferSource();
        src.buffer = decoded;
        src.loop = decoded.duration < totalSec;
        const gain = audioCtx.createGain();
        gain.gain.value = 0.85;
        src.connect(gain);
        gain.connect(audioCtx.destination);
        src.start(audioCtx.currentTime);
        stoppers.push(() => {
          try {
            src.stop();
          } catch {
            // ignore
          }
        });
      })
      .catch(() => {});
  }

  return {
    stop: () => {
      for (const s of stoppers) s();
      audioCtx.close().catch(() => {});
    },
  };
}
