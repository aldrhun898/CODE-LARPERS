import { motion } from "framer-motion";
import type { Config } from "../config";
import type { ResultCardModel } from "../logic/resultCard";

interface Props {
  config: Config;
  model: ResultCardModel;
  photoUrl: string;
  downloadError: string | null;
  onDownload: () => void;
  onRescan: () => void;
}

/** AC-03: captured image, both scores, classification. AC-05: download button. */
export function ResultPanel({ config, model, photoUrl, downloadError, onDownload, onRescan }: Props) {
  return (
    <motion.section className="card result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} aria-label="Scan result">
      <img className="photo" src={photoUrl} alt="Your captured face" />
      <div className="scores">
        <div className="score" data-testid="jeo-score">
          <span className="name">Jeo</span>
          <span className="pct">{model.jeoScore}%</span>
        </div>
        <div className="score" data-testid="gehlee-score">
          <span className="name">Gehlee</span>
          <span className="pct">{model.gehleeScore}%</span>
        </div>
      </div>
      <h2 className="classification" data-testid="classification">{model.classification}</h2>
      {model.easterEgg && <p className="egg-banner">{model.easterEggText}</p>}
      <div className="actions">
        <button className="btn primary" onClick={onDownload}>Download Result</button>
        <button className="btn" onClick={onRescan}>Scan again</button>
      </div>
      {downloadError && <p className="error" role="alert">{downloadError}</p>}
      <p className="disclaimer">{config.disclaimer}</p>
    </motion.section>
  );
}
