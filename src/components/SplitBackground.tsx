interface Props {
  jeoSrc: string;
  gehleeSrc: string;
}

/** Full-page background: Jeo's reference photo on the left half, Gehlee's on the right. */
export function SplitBackground({ jeoSrc, gehleeSrc }: Props) {
  return (
    <div className="split-bg" aria-hidden="true" data-testid="split-bg">
      <div className="half left" style={{ backgroundImage: `url("${jeoSrc}")` }}>
        <span className="tag">Jeo</span>
      </div>
      <div className="half right" style={{ backgroundImage: `url("${gehleeSrc}")` }}>
        <span className="tag">Gehlee</span>
      </div>
      <div className="shade" />
    </div>
  );
}