const MONTHS = {
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  september: 8,
  sep: 8,
  sept: 8,
  october: 9,
  oct: 9,
  november: 10,
  nov: 10,
  december: 11,
  dec: 11,
};

export const getApiBase = () => {
  const base = import.meta.env.VITE_API_BASE;
  if (base) return base;
  const portfolioUrl =
    import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1/portfolio";
  return portfolioUrl.replace(/\/portfolio\/?$/, "");
};

export const getApiOrigin = (apiBase) =>
  apiBase.replace(/\/api\/v1\/?$/, "");

const CODING_PLATFORM_KEYS = ["leetcode", "codechef", "codeforces", "github"];

const EMPTY_PORTFOLIO = {
  site: { logoText: "", title: "" },
  navLinks: [],
  codingProfiles: {},
  hero: {
    name: "",
    subtitle: "",
    rotatingSubtitles: [],
    description: "",
    ctas: [],
  },
  about: { title: "", text: [] },
  education: { title: "", items: [] },
  skills: { title: "", subtitle: "", techStack: [], categories: [] },
  projects: { title: "", subtitle: "", items: [] },
  experience: { title: "", subtitle: "", items: [] },
  achievements: { title: "", subtitle: "", items: [] },
  contact: { title: "", subtitle: "", items: [] },
  footer: { text: "" },
};

const asArray = (value) => (Array.isArray(value) ? value : []);

const getHandleFromProfileUrl = (url) => {
  if (!url) return "";

  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    return parts[parts.length - 1] || "";
  } catch {
    return "";
  }
};

const normalizeCodingProfiles = (value) => {
  const source = value && typeof value === "object" ? value : {};

  return CODING_PLATFORM_KEYS.reduce((profiles, key) => {
    const entry = source[key];

    if (typeof entry === "string") {
      profiles[key] = { handle: entry.trim() };
    } else if (entry && typeof entry === "object") {
      const handle =
        typeof entry.handle === "string" && entry.handle.trim()
          ? entry.handle.trim()
          : getHandleFromProfileUrl(entry.url);

      profiles[key] = {
        ...entry,
        handle,
      };
    }

    return profiles;
  }, {});
};

export const normalizePortfolio = (payload) => {
  const data = payload && typeof payload === "object" ? payload : {};
  const site = { ...EMPTY_PORTFOLIO.site, ...(data.site || {}) };
  const hero = {
    ...EMPTY_PORTFOLIO.hero,
    ...(data.hero || {}),
    rotatingSubtitles: asArray(data.hero?.rotatingSubtitles),
    ctas: asArray(data.hero?.ctas),
  };

  return {
    ...EMPTY_PORTFOLIO,
    ...data,
    site,
    hero,
    navLinks: asArray(data.navLinks),
    codingProfiles: normalizeCodingProfiles(data.codingProfiles),
    about: {
      ...EMPTY_PORTFOLIO.about,
      ...(data.about || {}),
      text: asArray(data.about?.text),
    },
    education: {
      ...EMPTY_PORTFOLIO.education,
      ...(data.education || {}),
      items: asArray(data.education?.items),
    },
    skills: {
      ...EMPTY_PORTFOLIO.skills,
      ...(data.skills || {}),
      techStack: asArray(data.skills?.techStack),
      categories: asArray(data.skills?.categories).map((category) => ({
        ...category,
        items: asArray(category?.items),
      })),
    },
    projects: {
      ...EMPTY_PORTFOLIO.projects,
      ...(data.projects || {}),
      items: asArray(data.projects?.items).map((project) => ({
        ...project,
        description: asArray(project?.description),
        tags: asArray(project?.tags),
      })),
    },
    experience: {
      ...EMPTY_PORTFOLIO.experience,
      ...(data.experience || {}),
      items: asArray(data.experience?.items).map((item) => ({
        ...item,
        bullets: asArray(item?.bullets),
      })),
    },
    achievements: {
      ...EMPTY_PORTFOLIO.achievements,
      ...(data.achievements || {}),
      items: asArray(data.achievements?.items),
    },
    contact: {
      ...EMPTY_PORTFOLIO.contact,
      ...(data.contact || {}),
      items: asArray(data.contact?.items),
    },
    footer: { ...EMPTY_PORTFOLIO.footer, ...(data.footer || {}) },
  };
};

export const createNavLinks = (navLinks) =>
  asArray(navLinks)
    .filter((link) => link && typeof link.id === "string" && link.id.trim())
    .map((link) => ({ ...link }));

export const parseStartDate = (period) => {
  if (!period) return 0;
  const [start] = String(period).split(/[-–—]/);
  const parts = start.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 1) {
    const yearOnly = Number(parts[0]);
    return Number.isNaN(yearOnly) ? 0 : new Date(yearOnly, 0, 1).getTime();
  }

  const month = MONTHS[parts[0].toLowerCase()];
  const year = Number(parts[1]);

  if (month === undefined || Number.isNaN(year)) return 0;
  return new Date(year, month, 1).getTime();
};

export const sortExperience = (items) =>
  [...asArray(items)].sort(
    (first, second) => parseStartDate(second.period) - parseStartDate(first.period)
  );

export const resolveCtaHref = (href, isDownload, apiOrigin) => {
  if (!href || href.startsWith("http") || href.startsWith("#")) return href;
  if (isDownload && href.startsWith("/api/")) return `${apiOrigin}${href}`;
  return href;
};

export const extractCgpa = (educationItems) => {
  for (const item of asArray(educationItems)) {
    const match = String(item?.details || "").match(/CGPA[:\s]+([\d.]+)/i);
    if (match) return match[1];
  }
  return null;
};

export const extractEmailAddress = (contactItems) => {
  const emailItem = asArray(contactItems).find(
    (item) =>
      item?.type === "email" ||
      String(item?.label || "").toLowerCase() === "email"
  );

  const href = emailItem?.href || "";
  const toParam = href.match(/[?&]to=([^&]+)/i);
  if (toParam) {
    try {
      return decodeURIComponent(toParam[1]);
    } catch {
      return toParam[1];
    }
  }

  if (href.startsWith("mailto:")) return href.replace("mailto:", "").split("?")[0];
  return null;
};

export const padNumber = (value) => String(value).padStart(2, "0");
