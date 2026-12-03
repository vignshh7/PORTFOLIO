import { ArrowUpRight } from "lucide-react";
import { padNumber } from "../lib/portfolio";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const METRIC_PATTERN =
  /(\b\d{1,3}(?:,\d{3})+\+?%?|\b\d+(?:\.\d+)?%|\b\d+\+)/g;
const METRIC_TEST = /^(\d{1,3}(?:,\d{3})+\+?%?|\d+(?:\.\d+)?%|\d+\+)$/;

const withMetrics = (text) =>
  String(text)
    .split(METRIC_PATTERN)
    .filter(Boolean)
    .map((part, index) =>
      METRIC_TEST.test(part) ? (
        <strong key={`${part}-${index}`} className="metric">
          {part}
        </strong>
      ) : (
        <span key={`${part}-${index}`}>{part}</span>
      )
    );

export default function Experience({ experience, onNavigate }) {
  return (
    <section className="section experience" id="experience">
      <div className="container">
        <div className="experience__top">
          <SectionHeading
            index="04"
            kicker="Track record"
            title={experience.title}
            subtitle={experience.subtitle}
          />

          <Reveal className="experience__summary" delay={0.1}>
            <span className="experience__count">
              {padNumber(experience.items.length)}
            </span>
            <p>
              Internships across <em>research</em>, <em>product</em> and{" "}
              <em>enterprise engineering</em>.
            </p>
          </Reveal>
        </div>

        <div className="timeline">
          {experience.items.map((item, index) => (
            <Reveal
              key={`${item.company}-${item.period}`}
              className="timeline-item"
              delay={index * 0.06}
            >
              <span className="timeline-item__marker" aria-hidden="true" />
              <div className="timeline-item__meta">
                <span className="timeline-item__period">{item.period}</span>
                <h3 className="timeline-item__company">{item.company}</h3>
              </div>

              <div className="timeline-item__card">
                <div className="timeline-item__head">
                  <h4>{item.role}</h4>
                  <span className="timeline-item__index" aria-hidden="true">
                    {padNumber(index + 1)}
                  </span>
                </div>

                {item.bullets?.length ? (
                  <ul className="timeline-item__points">
                    {item.bullets.map((bullet) => (
                      <li key={bullet}>{withMetrics(bullet)}</li>
                    ))}
                  </ul>
                ) : null}

                <span className="timeline-item__corner" aria-hidden="true">
                  <ArrowUpRight size={13} strokeWidth={3} />
                </span>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="experience__more" delay={0.05}>
          <span>Want the full story?</span>
          <button type="button" onClick={() => onNavigate("contact")}>
            Let&apos;s talk
            <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
          </button>
        </Reveal>
      </div>
    </section>
  );
}
