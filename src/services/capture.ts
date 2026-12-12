/** Grab the current video frame. Frames live only in memory and are never uploaded or stored. */

export interface CapturedFrame {
  /** Un-mirrored frame, used for face embedding. */
  raw: HTMLCanvasElement;
  /** Mirrored frame (what the user saw), used for display and the result card. */
  display: HTMLCanvasElement;
}

function newCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");
  return [c, ctx];
}

export function captureFrame(video: HTMLVideoElement): CapturedFrame {
  const w = video.videoWidth;
  const h = video.videoHeight;
  const [raw, rctx] = newCanvas(w, h);
  rctx.drawImage(video, 0, 0, w, h);
  const [display, dctx] = newCanvas(w, h);
  dctx.translate(w, 0);
  dctx.scale(-1, 1);
  dctx.drawImage(raw, 0, 0);
  return { raw, display };
}

/** Free pixel memory held by a canvas. */
export function disposeCanvas(c: HTMLCanvasElement | null | undefined): void {
  if (c) {
    c.width = 0;
    c.height = 0;
  }
}
