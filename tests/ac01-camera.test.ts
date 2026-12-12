import { describe, expect, it, vi, afterEach } from "vitest";
import { CameraError, startCamera, stopCamera } from "../src/services/camera";
import { canScan, faceStatus, faceStatusMessage } from "../src/logic/faceStatus";

function mockMediaDevices(getUserMedia: unknown) {
  Object.defineProperty(globalThis.navigator, "mediaDevices", { value: { getUserMedia }, configurable: true });
}

afterEach(() => {
  Object.defineProperty(globalThis.navigator, "mediaDevices", { value: undefined, configurable: true });
});

describe("AC-01 webcam detection", () => {
  it("returns the live stream when permission is granted", async () => {
    const stream = { getTracks: () => [] } as unknown as MediaStream;
    const gum = vi.fn().mockResolvedValue(stream);
    mockMediaDevices(gum);
    await expect(startCamera()).resolves.toBe(stream);
    expect(gum).toHaveBeenCalledWith(expect.objectContaining({ audio: false }));
  });

  it.each([
    ["NotAllowedError", "permission-denied"],
    ["NotFoundError", "no-camera"],
    ["NotReadableError", "in-use"],
    ["WeirdError", "unknown"],
  ])("maps %s to %s", async (name, kind) => {
    mockMediaDevices(vi.fn().mockRejectedValue(Object.assign(new Error("x"), { name })));
    await expect(startCamera()).rejects.toMatchObject({ kind });
  });

  it("reports unsupported browsers", async () => {
    await expect(startCamera()).rejects.toBeInstanceOf(CameraError);
    await expect(startCamera()).rejects.toMatchObject({ kind: "unsupported" });
  });

  it("stops every track", () => {
    const stop = vi.fn();
    stopCamera({ getTracks: () => [{ stop }, { stop }] } as unknown as MediaStream);
    expect(stop).toHaveBeenCalledTimes(2);
    expect(() => stopCamera(null)).not.toThrow();
  });

  it("classifies detected face counts", () => {
    expect(faceStatus(0)).toBe("none");
    expect(faceStatus(1)).toBe("one");
    expect(faceStatus(2)).toBe("multiple");
    expect(faceStatusMessage("multiple")).toMatch(/more than one/i);
  });

  it("enables scanning only with consent and exactly one face", () => {
    const ok = { consent: true, cameraActive: true, faceCount: 1, referencesReady: true, embedderReady: true, busy: false };
    expect(canScan(ok)).toBe(true);
    expect(canScan({ ...ok, faceCount: 0 })).toBe(false);
    expect(canScan({ ...ok, faceCount: 2 })).toBe(false);
    expect(canScan({ ...ok, consent: false })).toBe(false);
    expect(canScan({ ...ok, referencesReady: false })).toBe(false);
    expect(canScan({ ...ok, busy: true })).toBe(false);
  });
});
