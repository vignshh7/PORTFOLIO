import { getSkillCategoryIcon } from "../lib/icons";
import { padNumber } from "../lib/portfolio";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function Skills({ skills }) {
  const categories = skills.categories || [];

  if (!categories.length) return null;

  return (
    <section className="section skills" id="skills">
      <div className="container">
        <SectionHeading
          index="02"
          kicker="Capabilities"
          title={skills.title}
          subtitle={skills.subtitle}
        />

        <Reveal className="skills__rows" y={20}>
          {categories.map((category, index) => {
            const Icon = getSkillCategoryIcon(category.label);
            const items = category.items || [];

            return (
              <article className="skill-row" key={category.label}>
                <div className="skill-row__head">
                  <span className="skill-row__index" aria-hidden="true">
                    {padNumber(index + 1)}
                  </span>
                  <span className="skill-row__icon" aria-hidden="true">
                    <Icon size={19} strokeWidth={1.7} />
                  </span>
                  <div className="skill-row__label">
                    <h3>{category.label}</h3>
                  </div>
                </div>

                <div className="skill-row__items">
                  {items.map((item) => (
                    <span key={item.label} className="skill-chip">
                      {item.icon ? (
                        <img
                          src={item.icon}
                          alt=""
                          width="20"
                          height="20"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <span className="skill-chip__fallback" aria-hidden="true">
                          {item.label.charAt(0)}
                        </span>
                      )}
                      <span>{item.label}</span>
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
