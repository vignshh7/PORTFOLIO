import { ArrowUpRight, Globe2 } from "lucide-react";
import { getProjectIcon, GithubIcon } from "../lib/icons";
import { handleSpotlight } from "../lib/spotlight";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const accents = ["lime", "blue", "peach", "mint"];

export default function Projects({ projects }) {
  const items = projects.items || [];
  const total = String(items.length).padStart(2, "0");

  return (
    <section className="section projects" id="projects">
      <div className="container">
        <SectionHeading
          index="03"
          kicker="Selected work"
          title={projects.title}
          subtitle={projects.subtitle}
        />

        <div className="projects__grid">
          {items.map((project, index) => {
            const Icon = getProjectIcon(project);
            const liveUrl =
              project.liveUrl || project.demoUrl || project.previewUrl || "";
            const accent = accents[index % accents.length];

            return (
              <Reveal
                key={`${project.title}-${index}`}
                className={`project-card project-card--${accent}${
                  index === 0 ? " project-card--featured" : ""
                }`}
                delay={index * 0.08}
                onMouseMove={handleSpotlight}
              >
                <div
                  className={`project-card__visual${
                    project.imageUrl ? " project-card__visual--cover" : ""
                  }`}
                >
                  {project.imageUrl ? (
                    <img
                      className="project-card__cover"
                      src={project.imageUrl}
                      alt={`${project.title} cover`}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : null}
                  <div className="project-card__window" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <em>~/work/{String(index + 1).padStart(2, "0")}</em>
                  </div>
                  {project.imageUrl ? null : (
                    <>
                      <span className="project-card__big-index" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="project-card__watermark" aria-hidden="true">
                        <Icon size={132} strokeWidth={0.75} />
                      </span>
                    </>
                  )}
                  <div className="project-card__visual-meta">
                    <span className="project-card__status">{project.status}</span>
                    <span className="project-card__visual-label">
                      {project.tags?.[0] || "Project"}
                    </span>
                  </div>
                </div>

                <div className="project-card__body">
                  <div className="project-card__eyebrow">
                    <span>
                      {String(index + 1).padStart(2, "0")} / {total}
                    </span>
                    <span className="project-card__eyebrow-line" />
                    <span>{project.status}</span>
                  </div>

                  <h3>{project.title}</h3>

                  {project.description?.length ? (
                    <ul className="project-card__points">
                      {project.description.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  ) : null}

                  {project.tags?.length ? (
                    <div className="project-card__tags" aria-label="Technologies">
                      {project.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  ) : null}

                  <div className="project-card__footer">
                    {project.githubUrl ? (
                      <a
                        className="project-link"
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`View source for ${project.title} on GitHub`}
                      >
                        <GithubIcon size={16} aria-hidden="true" />
                        <span>View source</span>
                        <ArrowUpRight
                          size={15}
                          strokeWidth={2}
                          className="project-link__arrow"
                          aria-hidden="true"
                        />
                      </a>
                    ) : null}

                    {liveUrl ? (
                      <a
                        className="project-link project-link--live"
                        href={liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Live demo for ${project.title}`}
                      >
                        <Globe2 size={16} strokeWidth={1.9} aria-hidden="true" />
                        <span>Live demo</span>
                        <ArrowUpRight
                          size={15}
                          strokeWidth={2}
                          className="project-link__arrow"
                          aria-hidden="true"
                        />
                      </a>
                    ) : null}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
