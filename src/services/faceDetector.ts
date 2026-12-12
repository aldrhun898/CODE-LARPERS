/** MediaPipe face landmark detection (AC-01) - runs fully in the browser. */
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import type { Landmark } from "../logic/faceStatus";

export interface FaceDetector {
  detectVideo(video: HTMLVideoElement, timestampMs: number): Landmark[][];
  detectImage(image: HTMLImageElement | HTMLCanvasElement): Landmark[][];
  close(): void;
}

const base = () => import.meta.env?.BASE_URL ?? "/";

export async function createFaceDetector(mode: "VIDEO" | "IMAGE"): Promise<FaceDetector> {
  const vision = await FilesetResolver.forVisionTasks(`${base()}wasm`);
  const create = (delegate: "GPU" | "CPU") =>
    FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: `${base()}models/face_landmarker.task`, delegate },
      runningMode: mode,
      numFaces: 2, // 2 so we can tell "exactly one" from "more than one"
    });
  let landmarker: FaceLandmarker;
  try {
    landmarker = await create("GPU");
  } catch {
    landmarker = await create("CPU");
  }
  return {
    detectVideo: (video, ts) => landmarker.detectForVideo(video, ts).faceLandmarks,
    detectImage: (image) => landmarker.detect(image).faceLandmarks,
    close: () => landmarker.close(),
  };
}

