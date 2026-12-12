/** Load the configured Jeo / Gehlee reference images and embed them (in memory only). */
import type { Config } from "../config";
import type { Embedding } from "../logic/similarity";
import type { Embedder } from "./embedder";
import type { FaceDetector } from "./faceDetector";

export interface ReferenceEmbeddings {
  jeo: Embedding[];
  gehlee: Embedding[];
}

export class ReferenceError extends Error {}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new ReferenceError(`Reference image not found: ${url}`));
    img.src = url;
  });
}

/** Large photos confuse the detector; scale to a sane working size first. */
function toWorkingCanvas(img: HTMLImageElement, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * scale));
  c.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = c.getContext("2d");
  if (!ctx) throw new ReferenceError("Canvas 2D is not available");
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

const REFERENCE_MAX_SIDE = 1000;

async function embedAll(urls: string[], detector: FaceDetector, embedder: Embedder): Promise<Embedding[]> {
  const out: Embedding[] = [];
  for (const url of urls) {
    const canvas = toWorkingCanvas(await loadImage(url), REFERENCE_MAX_SIDE);
    const faces = detector.detectImage(canvas);
    if (faces.length === 0) throw new ReferenceError(`No face found in reference image: ${url}`);
    if (faces.length > 1) throw new ReferenceError(`Reference image must contain exactly one face: ${url}`);
    out.push(await embedder.embed(canvas, faces[0]));
    canvas.width = 0;
    canvas.height = 0;
  }
  if (out.length === 0) throw new ReferenceError("No reference images are configured");
  return out;
}

export async function loadReferenceEmbeddings(
  config: Config,
  detector: FaceDetector,
  embedder: Embedder,
): Promise<ReferenceEmbeddings> {
  return {
    jeo: await embedAll(config.references.jeo, detector, embedder),
    gehlee: await embedAll(config.references.gehlee, detector, embedder),
  };
}
