import { useCallback, useEffect, useMemo, useState } from "react";
import Admin from "./admin/Admin";
import About from "./components/About";
import Achievements from "./components/Achievements";
import AppLoader from "./components/AppLoader";
import Contact from "./components/Contact";
import ErrorState from "./components/ErrorState";
import Experience from "./components/Experience";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import Projects from "./components/Projects";
import ScrollProgress from "./components/ScrollProgress";
import Skills from "./components/Skills";
import useActiveSection from "./hooks/useActiveSection";
import useCodingStats from "./hooks/useCodingStats";
import {
  createNavLinks,
  extractEmailAddress,
  getApiBase,
  getApiOrigin,
  normalizePortfolio,
  resolveCtaHref,
  sortExperience,
} from "./lib/portfolio";

function App() {
  const isAdminRoute = window.location.pathname.startsWith("/admin");
  const apiBase = useMemo(() => getApiBase(), []);
  const apiOrigin = useMemo(() => getApiOrigin(apiBase), [apiBase]);

  const [portfolio, setPortfolio] = useState(null);
  const [status, setStatus] = useState("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const codingState = useCodingStats(portfolio?.codingProfiles);

  useEffect(() => {
    if (isAdminRoute) return undefined;

    const controller = new AbortController();
    let cancelled = false;

    const loadPortfolio = async () => {
      setStatus("loading");
      setPortfolio(null);

      try {
        const apiUrl =
          import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1/portfolio";
        const response = await fetch(apiUrl, { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }

        const payload = await response.json();
        const data = payload?.data || payload;

        if (!data) throw new Error("Portfolio payload was empty.");

        if (!cancelled) {
          setPortfolio(normalizePortfolio(data));
          setStatus("ready");
        }
      } catch (error) {
        if (error.name === "AbortError" || cancelled) return;
        console.warn("[portfolio] Live content unavailable.", error.message);
        setPortfolio(null);
        setStatus("error");
      }
    };

    loadPortfolio();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isAdminRoute, reloadKey]);

  const navLinks = useMemo(
    () => (portfolio ? createNavLinks(portfolio.navLinks) : []),
    [portfolio]
  );

  const sectionIds = useMemo(
    () => ["hero", ...navLinks.map((link) => link.id)],
    [navLinks]
  );

  const activeSection = useActiveSection(sectionIds);

  const sortedExperience = useMemo(
    () => (portfolio ? sortExperience(portfolio.experience.items) : []),
    [portfolio]
  );

  const techStack = useMemo(() => {
    const iconByLabel = new Map();

    (portfolio?.skills?.categories || []).forEach((category) => {
      (category.items || []).forEach((item) => {
        if (item?.label) {
          iconByLabel.set(item.label.toLowerCase(), item.icon || "");
        }
      });
    });

    return (portfolio?.skills?.techStack || [])
      .map((entry) => {
        const label = typeof entry === "string" ? entry : entry?.label;
        if (!label) return null;

        return {
          label,
          icon:
            (typeof entry === "object" && entry?.icon) ||
            iconByLabel.get(label.toLowerCase()) ||
            "",
        };
      })
      .filter(Boolean);
  }, [portfolio]);

  const heroCtas = useMemo(
    () =>
      (portfolio?.hero.ctas || []).map((cta) => ({
        ...cta,
        href: resolveCtaHref(cta.href, cta.download, apiOrigin),
      })),
    [portfolio, apiOrigin]
  );

  const emailAddress = useMemo(
    () => (portfolio ? extractEmailAddress(portfolio.contact.items) : null),
    [portfolio]
  );

  useEffect(() => {
    if (!portfolio) return;

    if (portfolio.site?.title) {
      document.title = portfolio.site.title;
    }

    const description = portfolio.hero?.description;
    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", description);
    }
  }, [portfolio]);

  const scrollToSection = useCallback((sectionId) => {
    const section = document.getElementById(sectionId);
    if (!section) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const headerOffset = sectionId === "hero" ? 0 : 88;
    const top =
      section.getBoundingClientRect().top + window.scrollY - headerOffset;

    window.scrollTo({
      top: Math.max(top, 0),
      behavior: reduceMotion ? "auto" : "smooth",
    });

    if (sectionId === "hero") {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`
      );
    } else {
      window.history.replaceState(null, "", `#${sectionId}`);
    }
  }, []);

  useEffect(() => {
    if (!portfolio) return undefined;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const navigationType =
      performance.getEntriesByType?.("navigation")?.[0]?.type || "navigate";
    const hash = window.location.hash.replace(/^#/, "");

    // A refresh should always start at the hero, even if the previous URL
    // carried a section hash. Real deep links still resolve normally.
    if (navigationType === "reload" || !hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      if (hash) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`
        );
      }
      return undefined;
    }

    const frame = window.requestAnimationFrame(() => scrollToSection(hash));
    return () => window.cancelAnimationFrame(frame);
  }, [portfolio, scrollToSection]);

  if (isAdminRoute) {
    return <Admin />;
  }

  if (status === "loading") {
    return <AppLoader />;
  }

  if (status === "error" || !portfolio) {
    return (
      <ErrorState
        message="The portfolio content could not be loaded from the API. Make sure the backend is running and try again."
        onRetry={() => setReloadKey((value) => value + 1)}
      />
    );
  }

  if (!portfolio.hero?.name && !portfolio.about?.text?.length) {
    return (
      <ErrorState
        message="No portfolio content was found. Check the API connection and try again."
        onRetry={() => setReloadKey((value) => value + 1)}
      />
    );
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <ScrollProgress />

      <Navbar
        brand={portfolio.site.logoText}
        siteTitle={portfolio.site.title}
        links={navLinks}
        activeSection={activeSection}
        onNavigate={scrollToSection}
      />

      <main id="main-content">
        <Hero
          hero={portfolio.hero}
          ctas={heroCtas}
          contacts={portfolio.contact.items}
          coding={codingState.stats}
          techStack={techStack}
          onNavigate={scrollToSection}
        />

        <About about={portfolio.about} education={portfolio.education} />

        {portfolio.skills.categories.length ? (
          <Skills skills={portfolio.skills} />
        ) : null}

        {portfolio.projects.items.length ? (
          <Projects projects={portfolio.projects} />
        ) : null}

        {sortedExperience.length ? (
          <Experience
            experience={{
              ...portfolio.experience,
              items: sortedExperience,
            }}
            onNavigate={scrollToSection}
          />
        ) : null}

        {portfolio.achievements.items.length ? (
          <Achievements achievements={portfolio.achievements} />
        ) : null}

        {portfolio.contact.items.length ? (
          <Contact
            contact={portfolio.contact}
            emailAddress={emailAddress}
          />
        ) : null}
      </main>

      <Footer
        footer={portfolio.footer}
        brand={portfolio.site.logoText}
        contact={portfolio.contact}
        onNavigate={scrollToSection}
      />
    </>
  );
}

export default App;
