// Downloads the model files the app needs at runtime into public/ (git-ignored)
// and copies the MediaPipe WASM runtime out of node_modules.
// Runs automatically after `npm install`; re-run with `npm run setup:assets`.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const modelsDir = join(root, "public", "models");
const wasmDir = join(root, "public", "wasm");

const downloads = [
  {
    name: "face_landmarker.task",
    url: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
  },
  {
    name: "face_recognition_model-weights_manifest.json",
    url: "https://raw.githubusercontent.com/vladmandic/face-api/master/model/face_recognition_model-weights_manifest.json",
  },
  {
    name: "face_recognition_model.bin",
    url: "https://raw.githubusercontent.com/vladmandic/face-api/master/model/face_recognition_model.bin",
  },
];

mkdirSync(modelsDir, { recursive: true });

for (const { name, url } of downloads) {
  const dest = join(modelsDir, name);
  if (existsSync(dest)) continue;
  try {
    console.log(`Downloading ${name} ...`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  } catch (err) {
    // Do not fail `npm install` offline; the app shows a clear error instead.
    console.warn(`Could not download ${name}: ${err.message}. Run "npm run setup:assets" when online.`);
  }
}

const wasmSrc = join(root, "node_modules", "@mediapipe", "tasks-vision", "wasm");
if (existsSync(wasmSrc)) {
  cpSync(wasmSrc, wasmDir, { recursive: true });
} else {
  console.warn("MediaPipe wasm folder not found; run npm install first.");
}
