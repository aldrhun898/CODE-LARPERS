import { useEffect, useRef, type RefObject } from "react";
import type { FaceDetector } from "../services/faceDetector";
import type { Landmark } from "../logic/faceStatus";

interface Props {
  stream: MediaStream;
  detector: FaceDetector | null;
  videoRef: RefObject<HTMLVideoElement | null>;
  /** Landmarks of the single detected face on the latest frame, else null. */
  landmarksRef: RefObject<Landmark[] | null>;
  onFaceCount: (count: number) => void;
  scanning: boolean;
}

function drawOverlay(canvas: HTMLCanvasElement, faces: Landmark[][]) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "rgba(80, 255, 220, 0.85)";
  for (const face of faces) {
    let minX = 1, minY = 1, maxX = 0, maxY = 0;
    for (const p of face) {
      ctx.fillRect(p.x * w - 1, p.y * h - 1, 2, 2);
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
    // Corner brackets around the face.
    const x0 = minX * w, x1 = maxX * w, y0 = minY * h, y1 = maxY * h;
    const L = Math.min(x1 - x0, y1 - y0) * 0.18;
    ctx.strokeStyle = faces.length === 1 ? "#ffd447" : "#ff6a6a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
      ctx.moveTo(x + dx * L, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * L);
    }
    ctx.stroke();
  }
}

/** Live mirrored webcam feed with a MediaPipe landmark / scanning overlay (AC-01). */
export function CameraView({ stream, detector, videoRef, landmarksRef, onFaceCount, scanning }: Props) {
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const lastCount = useRef(-1);
  const onFaceCountRef = useRef(onFaceCount);
  onFaceCountRef.current = onFaceCount;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = stream;
    void video.play().catch(() => undefined);
    return () => {
      video.srcObject = null;
    };
  }, [stream, videoRef]);

  useEffect(() => {
    let raf = 0;
    let lastTime = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const video = videoRef.current;
      const overlay = overlayRef.current;
      if (!video || !overlay || !detector || video.readyState < 2 || video.currentTime === lastTime) return;
      lastTime = video.currentTime;
      if (overlay.width !== video.videoWidth) {
        overlay.width = video.videoWidth;
        overlay.height = video.videoHeight;
      }
      let faces: Landmark[][] = [];
      try {
        faces = detector.detectVideo(video, performance.now());
      } catch {
        faces = [];
      }
      landmarksRef.current = faces.length === 1 ? faces[0] : null;
      drawOverlay(overlay, faces);
      if (faces.length !== lastCount.current) {
        lastCount.current = faces.length;
        onFaceCountRef.current(faces.length);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [detector, videoRef, landmarksRef]);

  return (
    <div className={`camera ${scanning ? "scanning" : ""}`}>
      <video ref={videoRef} playsInline muted aria-label="Live webcam feed" />
      <canvas ref={overlayRef} className="overlay" aria-hidden="true" />
      <div className="scanline" aria-hidden="true" />
    </div>
  );
}
