import { useCallback, useEffect, useRef, useState } from "react";
import { Celebration } from "./components/Celebration";
import { CameraView } from "./components/CameraView";
import { ConsentGate } from "./components/ConsentGate";
import { SplitBackground } from "./components/SplitBackground";
import { ResultPanel } from "./components/ResultPanel";
import { defaultConfig, type Config } from "./config";
import { shouldPlayTheme, shouldTriggerEasterEgg } from "./logic/easterEgg";
import { canScan, faceStatus, faceStatusMessage, type Landmark } from "./logic/faceStatus";
import { buildCardModel, type ResultCardModel } from "./logic/resultCard";
import { compareToReferences } from "./logic/similarity";
import { playTheme, stopTheme } from "./services/audio";
import { CameraError, startCamera, stopCamera } from "./services/camera";
import { captureFrame, disposeCanvas } from "./services/capture";
import { downloadResultCard } from "./services/cardRenderer";
import { loadEmbedder, type Embedder } from "./services/embedder";
import { createFaceDetector, type FaceDetector } from "./services/faceDetector";
import { loadReferenceEmbeddings, type ReferenceEmbeddings } from "./services/references";

type Phase = "consent" | "loading" | "live" | "error";

interface Result {
  model: ResultCardModel;
  photoUrl: string;
  photo: HTMLCanvasElement;
}

const MIN_SCAN_MS = 1200;
const errMsg = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback);

export default function App({ config = defaultConfig }: { config?: Config }) {
  const [phase, setPhase] = useState<Phase>("consent");
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [detector, setDetector] = useState<FaceDetector | null>(null);
  const [embedder, setEmbedder] = useState<Embedder | null>(null);
  const [references, setReferences] = useState<ReferenceEmbeddings | null>(null);
  const [faceCount, setFaceCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const landmarksRef = useRef<Landmark[] | null>(null);
  const resources = useRef<{ stream: MediaStream | null; detectors: FaceDetector[] }>({ stream: null, detectors: [] });
  const resultRef = useRef<Result | null>(null);
  resultRef.current = result;

  // Release camera, models and any retained image when leaving the page.
  useEffect(() => {
    const res = resources.current;
    return () => {
      stopCamera(res.stream);
      res.detectors.forEach((d) => d.close());
      stopTheme();
      disposeCanvas(resultRef.current?.photo);
    };
  }, []);

  const begin = useCallback(async () => {
    setPhase("loading");
    setFatalError(null);
    setReferenceError(null);
    const res = resources.current;
    try {
      stopCamera(res.stream);
      res.stream = await startCamera();
      setStream(res.stream);
    } catch (e) {
      setFatalError(e instanceof CameraError ? e.message : errMsg(e, "Could not start the camera."));
      setPhase("error");
      return;
    }
    try {
      const [live, emb] = await Promise.all([createFaceDetector("VIDEO"), loadEmbedder(config)]);
      res.detectors.push(live);
      setDetector(live);
      setEmbedder(emb);
      setPhase("live");
      try {
        const still = await createFaceDetector("IMAGE");
        res.detectors.push(still);
        setReferences(await loadReferenceEmbeddings(config, still, emb));
      } catch (e) {
        setReferenceError(
          `${errMsg(e, "Reference images could not be loaded.")} Add jeo.jpg and gehlee.jpg to public/references (see README).`,
        );
      }
    } catch (e) {
      setFatalError(`Could not load the face models. Run "npm run setup:assets" and reload. (${errMsg(e, "unknown error")})`);
      setPhase("error");
    }
  }, [config]);

  const clearResult = useCallback(() => {
    disposeCanvas(resultRef.current?.photo);
    setResult(null);
    setCelebrate(false);
    stopTheme();
  }, []);

  const scan = useCallback(async () => {
    const video = videoRef.current;
    const landmarks = landmarksRef.current;
    if (!video || !landmarks || !embedder || !references) return;
    setBusy(true);
    setScanError(null);
    try {
      const frame = captureFrame(video);
      const [embedding] = await Promise.all([
        embedder.embed(frame.raw, landmarks),
        new Promise((r) => setTimeout(r, MIN_SCAN_MS)),
      ]);
      disposeCanvas(frame.raw);
      const scores = compareToReferences(embedding, references, config);
      const model = buildCardModel(scores.jeo, scores.gehlee, config);
      setResult({ model, photo: frame.display, photoUrl: frame.display.toDataURL("image/jpeg", 0.92) });
      const triggered = shouldTriggerEasterEgg(scores.jeo, scores.gehlee, config);
      setCelebrate(triggered);
      if (shouldPlayTheme(triggered, audioEnabled)) void playTheme(config.themeSongUrl);
    } catch (e) {
      setScanError(`Scan failed: ${errMsg(e, "please try again.")}`);
    } finally {
      setBusy(false);
    }
  }, [embedder, references, config, audioEnabled]);

  const download = useCallback(async () => {
    if (!result) return;
    setDownloadError(null);
    try {
      await downloadResultCard(result.model, result.photo);
    } catch (e) {
      setDownloadError(errMsg(e, "Could not generate the result card."));
    }
  }, [result]);

  const toggleAudio = (enabled: boolean) => {
    setAudioEnabled(enabled);
    if (!enabled) stopTheme();
  };

  const ready = canScan({
    consent: phase === "live",
    cameraActive: !!stream && phase === "live",
    faceCount,
    referencesReady: !!references,
    embedderReady: !!embedder,
    busy,
  });
  const status = faceStatus(faceCount);

  return (
    <>
    <SplitBackground jeoSrc={config.references.jeo[0]} gehleeSrc={config.references.gehlee[0]} />
    <main className="app">
      <header>
        <h1>JeoLee Face Scanner</h1>
        <p className="tagline">Do you have the JeoLee genes? Find out!</p>
        <label className="audio-toggle">
          <input type="checkbox" checked={audioEnabled} onChange={(e) => toggleAudio(e.target.checked)} />
          Theme song
        </label>
      </header>

      {phase === "consent" && <ConsentGate config={config} onAccept={begin} />}

      {phase === "loading" && <p className="card status" role="status">Starting camera and loading face models...</p>}

      {phase === "error" && (
        <section className="card" role="alert">
          <p className="error">{fatalError}</p>
          <button className="btn primary" onClick={begin}>Try again</button>
        </section>
      )}

      {phase === "live" && stream && !result && (
        <section className="card">
          <CameraView
            stream={stream}
            detector={detector}
            videoRef={videoRef}
            landmarksRef={landmarksRef}
            onFaceCount={setFaceCount}
            scanning={busy}
          />
          <p className={`status face-${status}`} role="status">
            {busy ? "Scanning your JeoLee DNA..." : faceStatusMessage(status)}
          </p>
          {referenceError && <p className="error" role="alert">{referenceError}</p>}
          {!referenceError && !references && <p className="status">Loading reference faces...</p>}
          {scanError && <p className="error" role="alert">{scanError}</p>}
          <button className="btn primary big" onClick={scan} disabled={!ready}>
            Scan Face
          </button>
          <p className="disclaimer">{config.disclaimer}</p>
        </section>
      )}

      {result && (
        <ResultPanel
          config={config}
          model={result.model}
          photoUrl={result.photoUrl}
          downloadError={downloadError}
          onDownload={download}
          onRescan={clearResult}
        />
      )}

      <Celebration show={celebrate} text={config.easterEggText} onDismiss={() => setCelebrate(false)} />
    </main>
    </>
  );
}
