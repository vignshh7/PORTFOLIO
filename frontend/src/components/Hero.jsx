import { AnimatePresence, motion as Motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Mail,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getContactIcon, getCtaIcon } from "../lib/icons";
import HeroVisual from "./HeroVisual";

const EASE = [0.22, 1, 0.36, 1];

const ctaIcons = {
  download: Download,
  work: ArrowUpRight,
  contact: Mail,
  arrow: ArrowRight,
};

export default function Hero({
  hero,
  ctas = [],
  contacts = [],
  coding,
  techStack = [],
  onNavigate,
}) {
  const reduceMotion = useReducedMotion();
  const roles = hero.rotatingSubtitles?.length
    ? hero.rotatingSubtitles
    : [hero.subtitle].filter(Boolean);
  const [roleIndex, setRoleIndex] = useState(0);

  const socialItems = useMemo(
    () =>
      contacts
        .filter((item) => item.type !== "location" && item.href)
        .slice(0, 4),
    [contacts]
  );

  const [firstName, ...nameRest] = (hero.name || "").trim().split(/\s+/);
  const lastName = nameRest.join(" ");
  const activeRole = roles[roleIndex] || hero.subtitle;

  useEffect(() => {
    if (reduceMotion || roles.length < 2) return undefined;
    const interval = window.setInterval(() => {
      setRoleIndex((index) => (index + 1) % roles.length);
    }, 3200);
    return () => window.clearInterval(interval);
  }, [reduceMotion, roles.length]);

  const lineVariants = {
    hidden: { y: "110%" },
    show: {
      y: "0%",
      transition: { duration: 0.95, ease: EASE },
    },
  };

  return (
    <section className="hero" id="hero">
      <div className="hero__ambient" aria-hidden="true" />
      <div className="hero__grid" aria-hidden="true" />

      <div className="container hero__inner">
        <Motion.div
          className="hero__content"
          initial={reduceMotion ? false : "hidden"}
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
          }}
        >
          <Motion.div
            className="hero__eyebrow"
            variants={{
              hidden: { opacity: 0, y: 14 },
              show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
            }}
          >
            <span className="status-pill">
              <span className="status-pill__dot" />
              {hero.subtitle}
            </span>
          </Motion.div>

          <h1 className="hero-title">
            {firstName ? (
              <span className="hero-title__line">
                <Motion.span variants={lineVariants}>{firstName}</Motion.span>
              </span>
            ) : null}
            {lastName ? (
              <span className="hero-title__line hero-title__line--accent">
                <Motion.span variants={lineVariants}>{lastName}</Motion.span>
                <Motion.span
                  className="hero-title__period"
                  variants={{
                    hidden: { opacity: 0, scale: 0.4 },
                    show: {
                      opacity: 1,
                      scale: 1,
                      transition: { delay: 0.55, duration: 0.5, ease: EASE },
                    },
                  }}
                >
                  .
                </Motion.span>
              </span>
            ) : null}
          </h1>

          <Motion.div
            className="hero__role"
            variants={{
              hidden: { opacity: 0, y: 14 },
              show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
            }}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span className="hero__role-label">Also a</span>
            <span className="hero__role-slot" aria-live="off">
              <AnimatePresence mode="wait" initial={false}>
                <Motion.span
                  key={activeRole}
                  initial={reduceMotion ? false : { opacity: 0, y: 9 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -9 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {activeRole}
                </Motion.span>
              </AnimatePresence>
            </span>
          </Motion.div>

          <Motion.p
            className="hero__description"
            variants={{
              hidden: { opacity: 0, y: 16 },
              show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
            }}
          >
            {hero.description}
          </Motion.p>

          <Motion.div
            className="hero__ctas"
            variants={{
              hidden: { opacity: 0, y: 16 },
              show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
            }}
          >
            {ctas.map((cta, index) => {
              const Icon = ctaIcons[getCtaIcon(cta.label, cta.download)];
              const isPrimary = cta.variant === "primary" || index === 0;
              const isPlain = !isPrimary && index > 1;

              return (
                <a
                  key={`${cta.label}-${index}`}
                  className={`btn ${
                    isPrimary ? "btn--primary" : isPlain ? "btn--plain" : "btn--ghost"
                  }`}
                  href={cta.href}
                  download={cta.download || undefined}
                  onClick={(event) => {
                    if (!cta.href?.startsWith("#")) return;
                    event.preventDefault();
                    onNavigate(cta.href.replace("#", ""));
                  }}
                >
                  <span>{cta.label}</span>
                  <Icon size={16} strokeWidth={2.1} aria-hidden="true" />
                </a>
              );
            })}
          </Motion.div>

          {socialItems.length ? (
            <Motion.div
              className="hero__socials"
              variants={{
                hidden: { opacity: 0, y: 14 },
                show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
              }}
            >
              <span className="hero__socials-label">Find me</span>
              <span className="hero__socials-line" />
              {socialItems.map((item) => {
                const Icon = getContactIcon(item);
                return (
                  <a
                    key={item.label}
                    className="social-icon"
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    title={item.label}
                  >
                    <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                  </a>
                );
              })}
            </Motion.div>
          ) : null}
        </Motion.div>

        <Motion.div
          className="hero__visual-wrap"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
        >
          <HeroVisual coding={coding} />
        </Motion.div>
      </div>

      {techStack.length ? (
        <div className="hero-ticker" aria-hidden="true">
          <div className="hero-ticker__track">
            {[0, 1, 2, 3].flatMap((loop) =>
              techStack.map((tech) => (
                <span className="hero-ticker__item" key={`${tech.label}-${loop}`}>
                  <span className="hero-ticker__tech">
                    {tech.icon ? (
                      <img
                        className="hero-ticker__logo"
                        src={tech.icon}
                        alt=""
                        width="16"
                        height="16"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}
                    {tech.label}
                  </span>
                  <span className="hero-ticker__star">✦</span>
                </span>
              ))
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
