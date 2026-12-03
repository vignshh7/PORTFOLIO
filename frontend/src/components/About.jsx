import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function About({ about, education }) {
  const educationItems = education?.items || [];

  return (
    <section className="section about" id="about">
      <div className="container">
        <SectionHeading index="01" kicker="Introduction" title={about.title} />

        <div className="about__grid">
          <Reveal className="about__lede">
            <span className="about__label">
              <span className="about__label-dot" aria-hidden="true" />
              Profile · 2026
            </span>

            {about.text.map((paragraph, index) => (
              <p
                key={paragraph}
                className={index === 0 ? "about__statement" : "about__paragraph"}
              >
                {paragraph}
              </p>
            ))}

            <div className="about__signature" aria-hidden="true">
              <span />
              Curious by default, analytical by training
            </div>
          </Reveal>

          <Reveal className="about__side" delay={0.1} y={18}>
            <div className="about__edu-head">
              <span className="about__edu-kicker">Academics</span>
              <h3>{education?.title || "Education"}</h3>
            </div>

            <ol className="edu-timeline">
              {educationItems.map((item) => (
                <li
                  key={`${item.institution}-${item.period}`}
                  className="edu-item"
                >
                  <span className="edu-item__dot" aria-hidden="true" />
                  <span className="edu-item__period">{item.period}</span>
                  <h4>{item.institution}</h4>
                  {item.details ? <p>{item.details}</p> : null}
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
