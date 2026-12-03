import { getAchievementIcon } from "../lib/icons";
import { handleSpotlight } from "../lib/spotlight";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function Achievements({ achievements }) {
  return (
    <section className="section achievements" id="achievements">
      <div className="container">
        <SectionHeading
          index="05"
          kicker="Recognition"
          title={achievements.title}
          subtitle={achievements.subtitle}
        />

        <div className="achievements__grid">
          {achievements.items.map((item, index) => {
            const Icon = getAchievementIcon(item.iconClass);
            return (
              <Reveal
                key={`${item.title}-${index}`}
                className="achievement-card"
                delay={index * 0.08}
                onMouseMove={handleSpotlight}
              >
                <div className="achievement-card__top">
                  <span className="achievement-card__icon">
                    <Icon size={21} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="achievement-card__index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3>{item.title}</h3>
                <span className="achievement-card__company">{item.company}</span>
                <p>{item.description}</p>

                <span className="achievement-card__shine" aria-hidden="true" />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
