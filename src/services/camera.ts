/** AC-01: webcam access through the browser MediaDevices API, with friendly errors. */

export type CameraErrorKind = "unsupported" | "permission-denied" | "no-camera" | "in-use" | "unknown";

export class CameraError extends Error {
  constructor(
    public readonly kind: CameraErrorKind,
    message: string,
  ) {
    super(message);
    this.name = "CameraError";
  }
}

export const cameraErrorMessages: Record<CameraErrorKind, string> = {
  unsupported: "This browser does not support camera access. Try a recent Chrome, Edge, Firefox or Safari over HTTPS or localhost.",
  "permission-denied": "Camera permission was denied. Allow camera access in your browser settings and try again.",
  "no-camera": "No camera was found. Connect a webcam and try again.",
  "in-use": "The camera is busy or unreadable. Close other apps using it and try again.",
  unknown: "Could not start the camera.",
};

export function toCameraError(err: unknown): CameraError {
  const name = (err as { name?: string } | null)?.name;
  let kind: CameraErrorKind = "unknown";
  if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") kind = "permission-denied";
  else if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") kind = "no-camera";
  else if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") kind = "in-use";
  return new CameraError(kind, cameraErrorMessages[kind]);
}

export async function startCamera(): Promise<MediaStream> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    throw new CameraError("unsupported", cameraErrorMessages.unsupported);
  }
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
      audio: false,
    });
  } catch (err) {
    throw toCameraError(err);
  }
}

export function stopCamera(stream: MediaStream | null): void {
  stream?.getTracks().forEach((t) => t.stop());
}
