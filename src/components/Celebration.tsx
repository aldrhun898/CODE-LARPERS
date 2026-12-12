import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface Props {
  show: boolean;
  text: string;
  onDismiss: () => void;
}

const EMOJI = ["🧬", "✨", "🎉", "💜", "⭐", "🎶"];
const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  emoji: EMOJI[i % EMOJI.length],
  left: (i * 37) % 100,
  delay: (i % 7) * 0.12,
  duration: 2.4 + (i % 5) * 0.4,
}));

/** AC-04 celebration overlay. */
export function Celebration({ show, text, onDismiss }: Props) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="celebration"
          role="alert"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDismiss}
        >
          {!reduce &&
            PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                className="particle"
                style={{ left: `${p.left}%` }}
                initial={{ y: "-10vh", rotate: 0, opacity: 1 }}
                animate={{ y: "110vh", rotate: 360, opacity: 1 }}
                transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "linear" }}
              >
                {p.emoji}
              </motion.span>
            ))}
          <motion.h2
            className="celebration-text"
            initial={{ scale: 0.3, rotate: -8 }}
            animate={reduce ? { scale: 1 } : { scale: [0.3, 1.2, 1], rotate: [-8, 4, 0] }}
            transition={{ duration: 0.7 }}
          >
            {text}
          </motion.h2>
          <p className="celebration-hint">Tap anywhere to continue</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
