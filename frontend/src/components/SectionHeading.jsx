import Reveal from "./Reveal";

export default function SectionHeading({
  index,
  kicker,
  title,
  subtitle,
  align = "left",
}) {
  return (
    <Reveal className={`section-heading section-heading--${align}`}>
      <span className="section-heading__index" aria-hidden="true">
        {index}
      </span>

      <div className="section-heading__main">
        <div className="section-heading__meta">
          <span className="section-kicker">{kicker}</span>
          <span className="section-heading__rule" aria-hidden="true" />
        </div>

        <h2 className="section-title">{title}</h2>
        {subtitle ? <p className="section-subtitle">{subtitle}</p> : null}
      </div>
    </Reveal>
  );
}
