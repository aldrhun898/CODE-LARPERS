/** Face embeddings (128-d) via face-api's recognition network, run in the browser. */
import { defaultConfig, type Config } from "../config";
import { computeCropBox } from "../logic/faceCrop";
import type { Landmark } from "../logic/faceStatus";

type FaceApi = typeof import("@vladmandic/face-api");

export interface Embedder {
  /** Embed one face found by MediaPipe in `source` (landmarks are normalised 0..1). */
  embed(source: HTMLCanvasElement | HTMLImageElement, landmarks: Landmark[]): Promise<Float32Array>;
}

const base = () => import.meta.env?.BASE_URL ?? "/";

export async function loadEmbedder(config: Config = defaultConfig): Promise<Embedder> {
  const faceapi: FaceApi = await import("@vladmandic/face-api");
  // Prefer WebGL, fall back to the plain CPU backend (always available).
  const tf = faceapi.tf as unknown as { setBackend(n: string): Promise<boolean>; ready(): Promise<void> };
  for (const backend of ["webgl", "cpu"]) {
    try {
      if (await tf.setBackend(backend)) break;
    } catch {
      /* try the next backend */
    }
  }
  await tf.ready();
  await faceapi.nets.faceRecognitionNet.loadFromUri(`${base()}models`);
  const size = config.embeddingInputSize;

  return {
    async embed(source, landmarks) {
      const w = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
      const h = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
      const box = computeCropBox(landmarks, w, h, config.cropPadding);
      const crop = document.createElement("canvas");
      crop.width = size;
      crop.height = size;
      const ctx = crop.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D is not available");
      // Level the eyes, centre the face, scale the crop square to the network input.
      ctx.translate(size / 2, size / 2);
      ctx.rotate(-box.angle);
      ctx.scale(size / box.size, size / box.size);
      ctx.translate(-box.cx, -box.cy);
      ctx.drawImage(source, 0, 0);
      const result = await faceapi.nets.faceRecognitionNet.computeFaceDescriptor(crop);
      return Array.isArray(result) ? result[0] : (result as Float32Array);
    },
  };
}


