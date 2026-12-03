import { AnimatePresence, motion as Motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function Navbar({
  brand,
  siteTitle,
  links = [],
  activeSection,
  onNavigate,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 900) setIsOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [isOpen]);

  const go = (event, id) => {
    event.preventDefault();
    setIsOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`site-header${isScrolled ? " is-scrolled" : ""}${
        isOpen ? " is-open" : ""
      }`}
    >
      <nav className="nav-shell" aria-label="Primary navigation">
        <div className="brand">
          <a
            className="brand-mark"
            href="#hero"
            aria-label={`${siteTitle || brand} — home`}
            onClick={(event) => go(event, "hero")}
          >
            V<span className="brand-mark__dot">.</span>
          </a>
          <a className="brand-name" href="/admin" aria-label="Portfolio admin">
            {brand}
          </a>
        </div>

        <div className="nav-links" aria-label="Sections">
          {links.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`nav-link${isActive ? " is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={(event) => go(event, link.id)}
              >
                {isActive ? (
                  <Motion.span
                    className="nav-active-pill"
                    layoutId="nav-active-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 32 }
                    }
                  />
                ) : null}
                <span>{link.label}</span>
              </a>
            );
          })}
        </div>

        <div className="nav-actions">
          <a
            className="nav-cta"
            href="#contact"
            onClick={(event) => go(event, "contact")}
          >
            <span>Let&apos;s talk</span>
            <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="menu-button"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsOpen((value) => !value)}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen ? (
          <Motion.div
            id="mobile-navigation"
            className="mobile-menu"
            initial={reduceMotion ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-menu__inner">
              <p className="mobile-menu__label">Navigate</p>
              <div className="mobile-menu__links">
                {links.map((link, index) => (
                  <Motion.a
                    key={link.id}
                    href={`#${link.id}`}
                    className={`mobile-link${
                      activeSection === link.id ? " is-active" : ""
                    }`}
                    onClick={(event) => go(event, link.id)}
                    initial={reduceMotion ? false : { opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * index, duration: 0.35 }}
                  >
                    <span className="mobile-link__index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{link.label}</span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </Motion.a>
                ))}
              </div>
              <a
                className="btn btn--primary mobile-menu__cta"
                href="#contact"
                onClick={(event) => go(event, "contact")}
              >
                Start a conversation
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </Motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
