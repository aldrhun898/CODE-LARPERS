import type { Config } from "../config";

interface Props {
  config: Config;
  onAccept: () => void;
}

/** Explicit consent before the camera starts or any face is processed. */
export function ConsentGate({ config, onAccept }: Props) {
  return (
    <section className="card consent" aria-labelledby="consent-title">
      <h2 id="consent-title">Before we scan your face</h2>
      <ul>
        <li>The app will ask to use your webcam and analyse your face to estimate how much you resemble Jeo and Gehlee.</li>
        <li>Everything runs in your browser. Your image is never uploaded and is not saved. It is discarded when you scan again or leave.</li>
        <li>{config.disclaimer}</li>
      </ul>
      <button className="btn primary" onClick={onAccept}>
        I agree, turn on camera
      </button>
    </section>
  );
}
