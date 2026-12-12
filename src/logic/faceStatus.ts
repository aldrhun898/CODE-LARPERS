/** AC-01 / AC-02 gating decisions. Pure. */

export interface Landmark {
  x: number;
  y: number;
  z?: number;
}

export type FaceStatus = "none" | "one" | "multiple";

export function faceStatus(faceCount: number): FaceStatus {
  if (faceCount <= 0) return "none";
  return faceCount === 1 ? "one" : "multiple";
}

export function faceStatusMessage(status: FaceStatus): string {
  switch (status) {
    case "none":
      return "No face detected. Move into the frame.";
    case "multiple":
      return "More than one face detected. Only one person can scan at a time.";
    case "one":
      return "Face locked. Ready to scan!";
  }
}

export interface ScanGate {
  consent: boolean;
  cameraActive: boolean;
  faceCount: number;
  referencesReady: boolean;
  embedderReady: boolean;
  busy: boolean;
}

/** The Scan button is enabled only when exactly one face is visible and everything is ready. */
export function canScan(g: ScanGate): boolean {
  return (
    g.consent && g.cameraActive && g.faceCount === 1 && g.referencesReady && g.embedderReady && !g.busy
  );
}
