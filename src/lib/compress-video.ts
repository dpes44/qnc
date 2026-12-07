/**
 * Shrinks a proof video in the browser before upload, using the phone's
 * hardware encoder (WebCodecs, via Mediabunny). Proof matters more than
 * quality, so every video becomes:
 *   - MP4 / H.264 (plays in every browser, unlike iPhone HEVC .mov files)
 *   - at most 1280 px on the longest side (720p), 30 fps
 *   - ~1 Mbps, no audio  →  about 4 MB for 30 seconds
 *   - at most MAX_SECONDS long
 *
 * Returns null when the browser can't do it; the caller then decides whether
 * the original is small enough to upload as is.
 */

export const MAX_SECONDS = 60;
const MAX_SIDE = 1280;
const VIDEO_BITRATE = 1_000_000;
const FRAME_RATE = 30;
/** MP4 files already this small are uploaded untouched. */
const SKIP_BELOW_BYTES = 8 * 1024 * 1024;

export type CompressResult = { blob: Blob; type: "video/mp4" };
export type CompressJob = { promise: Promise<CompressResult | null>; cancel: () => void };

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

export function shouldCompress(file: Blob, type: string) {
  return !(type === "video/mp4" && file.size <= SKIP_BELOW_BYTES);
}

export function compressVideo(file: Blob, onProgress?: (fraction: number) => void): CompressJob {
  let cancel = () => {};
  let cancelled = false;

  const promise = (async (): Promise<CompressResult | null> => {
    if (typeof window === "undefined" || typeof VideoEncoder === "undefined" || typeof VideoDecoder === "undefined") {
      return null;
    }
    try {
      const mb = await import("mediabunny");
      const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
      const track = await input.getPrimaryVideoTrack();
      if (!track) return null;

      // Display size is after rotation, so portrait iPhone clips stay portrait.
      const [dw, dh] = await Promise.all([track.getDisplayWidth(), track.getDisplayHeight()]);
      const scale = Math.min(1, MAX_SIDE / Math.max(dw, dh));
      const width = even(dw * scale);
      const height = even(dh * scale);

      const codec = await mb.getFirstEncodableVideoCodec(["avc"], { width, height });
      if (!codec) return null;

      const duration = await input.computeDuration();
      const output = new mb.Output({
        format: new mb.Mp4OutputFormat({ fastStart: "in-memory" }),
        target: new mb.BufferTarget(),
      });
      const conversion = await mb.Conversion.init({
        input,
        output,
        tracks: "primary",
        video: {
          width,
          height,
          fit: "contain",
          codec,
          frameRate: FRAME_RATE,
          quality: new mb.Quality({ bitrate: VIDEO_BITRATE }),
          forceTranscode: true,
        },
        audio: { discard: true },
        trim: { start: 0, end: Math.min(duration || MAX_SECONDS, MAX_SECONDS) },
      });
      if (!conversion.isValid) return null;

      cancel = () => {
        cancelled = true;
        void conversion.cancel().catch(() => {});
      };
      if (cancelled) return null;
      conversion.onProgress = (p) => onProgress?.(p);
      await conversion.execute();

      const buffer = output.target.buffer;
      if (!buffer || cancelled) return null;
      return { blob: new Blob([buffer], { type: "video/mp4" }), type: "video/mp4" };
    } catch (err) {
      if (!cancelled) console.warn("Video compression failed, falling back to the original file", err);
      return null;
    }
  })();

  return {
    promise,
    cancel: () => {
      cancelled = true;
      cancel();
    },
  };
}
