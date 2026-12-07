"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { Camera, FileVideo, Loader2, RotateCcw, Square, Trash2, Upload } from "lucide-react";
import type { DayInfo } from "@/lib/proof-status";
import { completeProofUpload, deleteProof, startProofUpload } from "@/app/app/theatre/actions";
import { compressVideo, shouldCompress, MAX_SECONDS as MAX_KEPT_SECONDS, type CompressJob } from "@/lib/compress-video";
import { ConfirmButton } from "@/components/confirm-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ProofMeta, ProofVideo } from "./proof-dialog";

const MAX_SECONDS = 30;
const VIDEO_BITRATE = 1_000_000; // ~4 MB for 30 s
/** Same limit as the server. Only reached when the phone can't shrink a video. */
const MAX_UPLOAD_BYTES = 150 * 1024 * 1024;
const RECORDER_TYPES = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];

type Step = "start" | "recording" | "compressing" | "preview" | "uploading";

function guessType(file: File) {
  if (file.type) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase();
  return ext === "mov" ? "video/quicktime" : ext === "webm" ? "video/webm" : ext === "3gp" ? "video/3gpp" : "video/mp4";
}

/** Grabs a JPEG frame from the video for a thumbnail. Best effort: resolves null on failure. */
function makeThumbnail(blob: Blob): Promise<Blob | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    const done = (b: Blob | null) => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(b);
    };
    const timer = setTimeout(() => done(null), 5000);
    video.onloadeddata = () => {
      const d = Number.isFinite(video.duration) ? video.duration : 2;
      video.currentTime = Math.min(1, d / 2);
    };
    video.onseeked = () => {
      const w = 480;
      const h = Math.round((video.videoHeight / video.videoWidth) * w) || 270;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d")?.drawImage(video, 0, 0, w, h);
      canvas.toBlob((b) => done(b), "image/jpeg", 0.7);
    };
    video.onerror = () => done(null);
    video.src = url;
  });
}

function putWithProgress(url: string, body: Blob, contentType: string, onProgress?: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Network error during upload. Check your connection and try again."));
    xhr.send(body);
  });
}

export function UploadDialog({
  bookingId,
  day,
  subtitle,
  onClose,
}: {
  bookingId: string;
  day: DayInfo | null;
  subtitle: string;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>("start");
  const [replacing, setReplacing] = useState(false);
  const [clip, setClip] = useState<{ blob: Blob; type: string; url: string; originalSize: number } | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();

  const liveRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const compressRef = useRef<CompressJob | null>(null);

  const hasProof = !!day?.proofId;
  const showExisting = hasProof && !replacing && step === "start";

  function stopCamera() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  function cancelCompression() {
    compressRef.current?.cancel();
    compressRef.current = null;
  }

  function reset() {
    cancelCompression();
    stopCamera();
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    recorderRef.current = null;
    setClip((c) => {
      if (c) URL.revokeObjectURL(c.url);
      return null;
    });
    setStep("start");
    setReplacing(false);
    setSeconds(0);
    setProgress(0);
    setError(null);
  }

  function retake() {
    cancelCompression();
    setClip((c) => {
      if (c) URL.revokeObjectURL(c.url);
      return null;
    });
    setStep("start");
    setReplacing(true);
    setError(null);
  }

  useEffect(
    () => () => {
      stopCamera();
      compressRef.current?.cancel();
    },
    [],
  );

  function showClip(blob: Blob, type: string, originalSize: number) {
    setClip({ blob, type, url: URL.createObjectURL(blob), originalSize });
    setStep("preview");
  }

  /** Shrinks the video on the phone, then shows the preview of what will be uploaded. */
  async function acceptClip(blob: Blob, type: string) {
    if (!shouldCompress(blob, type)) return showClip(blob, type, blob.size);

    setStep("compressing");
    setProgress(0);
    const job = compressVideo(blob, setProgress);
    compressRef.current = job;
    const result = await job.promise;
    if (compressRef.current !== job) return; // cancelled (closed or retaken)
    compressRef.current = null;

    // Keep the original if the phone couldn't shrink it, or if it was already smaller.
    if (result && (result.blob.size < blob.size || type !== "video/mp4")) {
      return showClip(result.blob, result.type, blob.size);
    }
    if (blob.size > MAX_UPLOAD_BYTES) {
      setStep("start");
      setReplacing(true);
      setError("This video is too large and this phone couldn't shrink it. Use “Record video” instead, or pick a shorter clip.");
      return;
    }
    showClip(blob, type, blob.size);
  }

  async function startRecording() {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("This browser can't record video. Use “Choose a video” instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30, max: 30 },
        },
        audio: true,
      });
      streamRef.current = stream;
      // The preview <video> attaches the stream itself when it mounts (see attachPreview).
      setStep("recording");

      const mimeType = RECORDER_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: VIDEO_BITRATE });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      recorder.onstop = () => {
        stopCamera();
        const type = (recorder.mimeType || mimeType || "video/webm").split(";")[0];
        if (chunks.length) void acceptClip(new Blob(chunks, { type }), type);
      };
      recorderRef.current = recorder;
      recorder.start(1000);

      const started = Date.now();
      setSeconds(0);
      timerRef.current = setInterval(() => {
        const s = Math.floor((Date.now() - started) / 1000);
        setSeconds(s);
        if (s >= MAX_SECONDS && recorder.state === "recording") recorder.stop();
      }, 250);
    } catch {
      stopCamera();
      setStep("start");
      setError("Couldn't open the camera. Allow camera access in your browser, or use “Choose a video”.");
    }
  }

  /** Callback ref: connects the camera to the preview as soon as the element exists. */
  function attachPreview(el: HTMLVideoElement | null) {
    liveRef.current = el;
    const stream = streamRef.current;
    if (el && stream && el.srcObject !== stream) {
      el.srcObject = stream;
      el.play().catch(() => {});
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    void acceptClip(file, guessType(file));
  }

  async function upload() {
    if (!clip || !day) return;
    setStep("uploading");
    setError(null);
    setProgress(0);
    try {
      const [ticket, thumb] = await Promise.all([
        startProofUpload({ bookingId, date: day.date, contentType: clip.type, size: clip.blob.size }),
        makeThumbnail(clip.blob),
      ]);
      if ("error" in ticket) throw new Error(ticket.error);

      await putWithProgress(ticket.videoUrl, clip.blob, ticket.videoContentType, setProgress);
      let thumbnailKey: string | null = null;
      if (thumb) {
        try {
          await putWithProgress(ticket.thumbnailUrl, thumb, "image/jpeg");
          thumbnailKey = ticket.thumbnailKey;
        } catch {
          // The thumbnail is optional.
        }
      }
      const res = await completeProofUpload({
        bookingId,
        date: day.date,
        videoKey: ticket.videoKey,
        videoContentType: ticket.videoContentType,
        thumbnailKey,
      });
      if (res.error) throw new Error(res.error);
      toast.success(`Proof uploaded for ${format(parseISO(day.date), "d MMM")}`);
      reset();
      onClose();
    } catch (err) {
      setStep("preview");
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    }
  }

  function removeProof() {
    if (!day?.proofId) return;
    setError(null);
    startDelete(async () => {
      const res = await deleteProof(day.proofId!);
      if (res.error) return setError(res.error);
      toast.success(`Video deleted for ${format(parseISO(day.date), "d MMM")}`);
      reset();
      onClose();
    });
  }

  const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(1);

  return (
    <Dialog
      open={!!day}
      onOpenChange={(open) => {
        if (!open && step !== "uploading") {
          reset();
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-lg" showCloseButton={step !== "uploading"}>
        {day && (
          <>
            <DialogHeader>
              <DialogTitle>{format(parseISO(day.date), "EEEE d MMMM")}</DialogTitle>
              <DialogDescription>{subtitle}</DialogDescription>
            </DialogHeader>

            {showExisting && (
              <div className="grid gap-3">
                <ProofVideo proofId={day.proofId!} hasVideo={day.hasVideo} />
                <ProofMeta day={day} />
                {day.reviewComment && (
                  <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                    <span className="font-medium">Flagged:</span> {day.reviewComment}
                  </p>
                )}
                {day.status !== "accepted" && (
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={day.status === "flagged" ? "default" : "outline"}
                      onClick={() => setReplacing(true)}
                      disabled={deleting}
                    >
                      <RotateCcw /> Upload a new video
                    </Button>
                    <ConfirmButton
                      render={<Button variant="outline" className="text-destructive" disabled={deleting} />}
                      title={`Delete the video for ${format(parseISO(day.date), "d MMM")}?`}
                      confirmLabel="Delete video"
                      onConfirm={removeProof}
                    >
                      <Trash2 /> {deleting ? "Deleting…" : "Delete video"}
                    </ConfirmButton>
                  </div>
                )}
              </div>
            )}

            {step === "start" && (!hasProof || replacing) && (
              <div className="grid gap-3">
                <p className="text-sm text-muted-foreground">
                  Record about {MAX_SECONDS} seconds showing the ad playing on the screen. Recording stops by itself at{" "}
                  {MAX_SECONDS} seconds.
                </p>
                <p className="text-xs text-muted-foreground">
                  Videos are shrunk on your phone before uploading (sound removed, first {MAX_KEPT_SECONDS} seconds kept), so
                  they upload quickly even on mobile data.
                </p>
                <Button size="lg" className="h-12" onClick={startRecording}>
                  <Camera /> Record video
                </Button>
                <Button size="lg" variant="outline" className="h-12" onClick={() => fileRef.current?.click()}>
                  <FileVideo /> Choose a video
                </Button>
                <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={onFile} />
              </div>
            )}

            {step === "recording" && (
              <div className="grid gap-3">
                <div className="relative overflow-hidden rounded-lg bg-black">
                  <video ref={attachPreview} autoPlay muted playsInline className="aspect-video w-full object-cover" />
                  <div className="absolute top-2 left-2 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
                    <span className="size-2 animate-pulse rounded-full bg-red-500" />
                    {seconds}s / {MAX_SECONDS}s
                  </div>
                </div>
                <Button size="lg" variant="destructive" className="h-12" onClick={stopRecording}>
                  <Square /> Stop recording
                </Button>
              </div>
            )}

            {step === "compressing" && (
              <div className="grid gap-3 py-4">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Loader2 className="size-4 animate-spin text-primary" /> Making the video smaller…
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {Math.round(progress * 100)}% · Usually a few seconds. Keep this page open.
                </p>
                <Button variant="ghost" onClick={retake}>
                  Cancel
                </Button>
              </div>
            )}

            {(step === "preview" || step === "uploading") && clip && (
              <div className="grid gap-3">
                <video src={clip.url} controls playsInline className="aspect-video w-full rounded-lg bg-black" />
                <p className="text-xs text-muted-foreground">
                  {clip.originalSize > clip.blob.size ? (
                    <>
                      Shrunk from {mb(clip.originalSize)} MB to <span className="font-medium text-foreground">{mb(clip.blob.size)} MB</span>
                    </>
                  ) : (
                    <>{mb(clip.blob.size)} MB</>
                  )}
                </p>
                {step === "uploading" ? (
                  <div className="grid gap-1.5">
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full bg-primary transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
                    </div>
                    <p className="text-sm text-muted-foreground">Uploading… {Math.round(progress * 100)}%. Keep this page open.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="lg" variant="outline" className="h-12" onClick={retake}>
                      <RotateCcw /> Retake
                    </Button>
                    <Button size="lg" className="h-12" onClick={upload}>
                      <Upload /> Upload
                    </Button>
                  </div>
                )}
              </div>
            )}

            {error && <p className="text-sm text-destructive">{error}</p>}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
