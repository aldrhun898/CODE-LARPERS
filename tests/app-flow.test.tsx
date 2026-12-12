import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  faceCount: 1,
  onDetect: null as null | ((n: number) => void),
  playTheme: vi.fn().mockResolvedValue(true),
  stopTheme: vi.fn(),
  download: vi.fn().mockResolvedValue(undefined),
  embedding: [0, 0, 0, 0] as number[],
  references: { jeo: [[0, 0, 0, 0]], gehlee: [[5, 5, 5, 5]] } as { jeo: number[][]; gehlee: number[][] },
  referencesFail: false,
}));

vi.mock("../src/services/audio", () => ({ playTheme: mocks.playTheme, stopTheme: mocks.stopTheme }));
vi.mock("../src/services/cardRenderer", () => ({ downloadResultCard: mocks.download }));
vi.mock("../src/services/faceDetector", () => ({
  createFaceDetector: vi.fn(async () => ({
    detectVideo: () => Array.from({ length: mocks.faceCount }, () => Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }))),
    detectImage: () => [[]],
    close: vi.fn(),
  })),
}));
vi.mock("../src/services/embedder", () => ({
  loadEmbedder: vi.fn(async () => ({ embed: async () => mocks.embedding })),
}));
vi.mock("../src/services/references", () => ({
  loadReferenceEmbeddings: vi.fn(async () => {
    if (mocks.referencesFail) throw new Error("Reference image not found: /references/jeo.jpg");
    return mocks.references;
  }),
}));
vi.mock("../src/services/capture", () => ({
  captureFrame: () => {
    const make = () => ({ width: 4, height: 4, toDataURL: () => "data:image/jpeg;base64,AAAA" }) as unknown as HTMLCanvasElement;
    return { raw: make(), display: make() };
  },
  disposeCanvas: vi.fn(),
}));

import App from "../src/App";

function setupCamera(impl: () => Promise<unknown>) {
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: vi.fn(impl) }, configurable: true });
}
const goodStream = () => Promise.resolve({ getTracks: () => [{ stop: vi.fn() }] });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.faceCount = 1;
  mocks.embedding = [0, 0, 0, 0];
  mocks.references = { jeo: [[0, 0, 0, 0]], gehlee: [[5, 5, 5, 5]] };
  mocks.referencesFail = false;
  HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
  // jsdom has no canvas 2D context and no video frames.
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
  Object.defineProperty(HTMLVideoElement.prototype, "readyState", { get: () => 4, configurable: true });
  let t = 0;
  Object.defineProperty(HTMLVideoElement.prototype, "currentTime", { get: () => ++t, configurable: true });
  Object.defineProperty(HTMLVideoElement.prototype, "videoWidth", { get: () => 640, configurable: true });
  Object.defineProperty(HTMLVideoElement.prototype, "videoHeight", { get: () => 480, configurable: true });
});

async function accept() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: /i agree/i }));
  return user;
}

describe("App flow", () => {
  it("does not touch the camera before consent", () => {
    setupCamera(goodStream);
    render(<App />);
    expect(navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled();
    expect(screen.getByText(/never uploaded/i)).toBeInTheDocument();
  });

  it("AC-01: shows a friendly error when permission is denied", async () => {
    setupCamera(() => Promise.reject(Object.assign(new Error("no"), { name: "NotAllowedError" })));
    render(<App />);
    await accept();
    expect(await screen.findByText(/permission was denied/i)).toBeInTheDocument();
  });

  it("AC-01: shows a friendly error when there is no camera", async () => {
    setupCamera(() => Promise.reject(Object.assign(new Error("no"), { name: "NotFoundError" })));
    render(<App />);
    await accept();
    expect(await screen.findByText(/no camera was found/i)).toBeInTheDocument();
  });

  it("AC-01/02: scan button needs exactly one face", async () => {
    setupCamera(goodStream);
    mocks.faceCount = 2;
    render(<App />);
    await accept();
    expect(await screen.findByText(/more than one face/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /scan face/i })).toBeDisabled();
  });

  it("AC-02..05: scans, classifies, celebrates, plays theme and downloads", async () => {
    setupCamera(goodStream);
    render(<App />);
    const user = await accept();
    const scanBtn = screen.getByRole("button", { name: /scan face/i });
    await waitFor(() => expect(scanBtn).toBeEnabled());
    await user.click(scanBtn);

    expect(await screen.findByTestId("jeo-score", {}, { timeout: 4000 })).toHaveTextContent("100%");
    expect(screen.getByTestId("gehlee-score")).toHaveTextContent("0%");
    expect(screen.getByTestId("classification")).toHaveTextContent("THE CHOSEN ONE");
    expect(screen.getAllByText("JEOLEE GENES DETECTED!").length).toBeGreaterThan(0);
    expect(mocks.playTheme).toHaveBeenCalledTimes(1);
    expect(screen.getByAltText(/captured face/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /download result/i }));
    expect(mocks.download).toHaveBeenCalledTimes(1);
  });

  it("AC-04: no theme when audio is disabled, and the app still works", async () => {
    setupCamera(goodStream);
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByLabelText(/theme song/i));
    await user.click(screen.getByRole("button", { name: /i agree/i }));
    const scanBtn = screen.getByRole("button", { name: /scan face/i });
    await waitFor(() => expect(scanBtn).toBeEnabled());
    await user.click(scanBtn);
    expect(await screen.findByTestId("classification", {}, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.getAllByText("JEOLEE GENES DETECTED!").length).toBeGreaterThan(0);
    expect(mocks.playTheme).not.toHaveBeenCalled();
  });

  it("AC-04: no celebration below the threshold", async () => {
    setupCamera(goodStream);
    mocks.references = { jeo: [[9, 9, 9, 9]], gehlee: [[9, 9, 9, 9]] };
    render(<App />);
    const user = await accept();
    const scanBtn = screen.getByRole("button", { name: /scan face/i });
    await waitFor(() => expect(scanBtn).toBeEnabled());
    await user.click(scanBtn);
    expect(await screen.findByTestId("classification", {}, { timeout: 4000 })).toHaveTextContent("Random NPC");
    expect(screen.queryByText("JEOLEE GENES DETECTED!")).not.toBeInTheDocument();
    expect(mocks.playTheme).not.toHaveBeenCalled();
  });

  it("explains missing reference images and keeps scanning disabled", async () => {
    setupCamera(goodStream);
    mocks.referencesFail = true;
    render(<App />);
    await accept();
    expect(await screen.findByText(/reference image not found/i)).toBeInTheDocument();
    await act(async () => {});
    expect(screen.getByRole("button", { name: /scan face/i })).toBeDisabled();
  });
});
