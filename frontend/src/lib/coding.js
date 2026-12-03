const CACHE_KEY = "portfolio:coding-stats:v3";
const CACHE_TTL_MS = 30 * 60 * 1000;
const PROFILE_KEYS = ["leetcode", "codechef", "codeforces", "github"];

export const CODING_ENDPOINT =
  import.meta.env.VITE_CODING_ENDPOINT || "/api/coding-stats";

const cleanHandle = (value) =>
  typeof value === "string" ? value.trim().replace(/^@/, "") : "";

/**
 * Handles live in the backend portfolio document, so the browser never owns a
 * hardcoded username. We normalize the object down to plain handle strings.
 */
export const getCodingHandles = (codingProfiles = {}) =>
  PROFILE_KEYS.reduce((handles, key) => {
    const entry = codingProfiles?.[key];
    const handle = cleanHandle(
      typeof entry === "string" ? entry : entry?.handle
    );
    if (handle) handles[key] = handle;
    return handles;
  }, {});

export const getCodingProfileUrl = (key, handle, url) => {
  if (url) return url;
  if (!handle) return "";

  switch (key) {
    case "leetcode":
      return `https://leetcode.com/u/${handle}/`;
    case "codechef":
      return `https://www.codechef.com/users/${handle}`;
    case "codeforces":
      return `https://codeforces.com/profile/${handle}`;
    case "github":
      return `https://github.com/${handle}`;
    default:
      return "";
  }
};

export const getMaxRating = (profile) =>
  Number(profile?.maxRating || profile?.rating) || 0;

export const normalizeCodingStats = (payload, codingProfiles = {}) => {
  const profiles = payload?.profiles || {};

  const normalized = PROFILE_KEYS.reduce((accumulator, key) => {
    const profile = profiles[key] || {};
    const configured = codingProfiles?.[key] || {};
    const configuredHandle = cleanHandle(
      typeof configured === "string" ? configured : configured?.handle
    );
    const handle = cleanHandle(profile.handle) || configuredHandle;

    accumulator[key] = {
      live: Boolean(profile.live),
      ...profile,
      handle,
      url:
        profile.url ||
        getCodingProfileUrl(key, handle, configured?.url || ""),
    };

    return accumulator;
  }, {});

  return {
    ...normalized,
    fetchedAt: payload?.fetchedAt || null,
  };
};

const getHandlesSignature = (codingProfiles) =>
  JSON.stringify(getCodingHandles(codingProfiles));

export const readCodingCache = (codingProfiles) => {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed?.savedAt || Date.now() - parsed.savedAt > CACHE_TTL_MS) {
      return null;
    }

    if (parsed.signature !== getHandlesSignature(codingProfiles)) return null;

    return {
      stats: normalizeCodingStats(parsed.payload, codingProfiles),
      status: "cached",
      fetchedAt: parsed.payload?.fetchedAt || null,
      savedAt: parsed.savedAt,
    };
  } catch {
    return null;
  }
};

export const writeCodingCache = (payload, codingProfiles) => {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        savedAt: Date.now(),
        signature: getHandlesSignature(codingProfiles),
        payload,
      })
    );
  } catch {
    // Storage can be unavailable in private browsing; the live state still works.
  }
};

export const emptyCodingStats = (codingProfiles = {}) =>
  normalizeCodingStats(null, codingProfiles);

const numberFormatter = new Intl.NumberFormat("en-US");

export const formatNumber = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  return numberFormatter.format(Number(value));
};

export const formatCompact = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value));
};

export const formatPercent = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  return `${Number(value).toFixed(Number(value) < 10 ? 2 : 1)}%`;
};

export const formatRelativeTime = (iso) => {
  if (!iso) return "not synced yet";

  const timestamp = new Date(iso).getTime();
  if (Number.isNaN(timestamp)) return "not synced yet";

  const minutes = Math.max(0, Math.round((Date.now() - timestamp) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  return `${days}d ago`;
};

export const getDifficultyTotal = (leetcode) =>
  (leetcode?.easy || 0) + (leetcode?.medium || 0) + (leetcode?.hard || 0);

/**
 * Browser-side rescue path. The serverless route is preferred, but GitHub's
 * REST API and the community LeetCode mirror both allow CORS, so we can still
 * refresh some numbers if the route is not deployed.
 */
const fetchDirectStats = async (codingProfiles) => {
  const handles = getCodingHandles(codingProfiles);
  const { leetcode: leetcodeHandle, github: githubHandle } = handles;

  if (!leetcodeHandle && !githubHandle) {
    throw new Error("No coding handles configured");
  }

  const [leetcodeResult, githubResult, reposResult] = await Promise.allSettled([
    leetcodeHandle
      ? fetch(`https://leetcode-api-faisalshohag.vercel.app/${leetcodeHandle}`).then(
          (response) => {
            if (!response.ok) throw new Error("LeetCode mirror unavailable");
            return response.json();
          }
        )
      : Promise.resolve(null),
    githubHandle
      ? fetch(`https://api.github.com/users/${githubHandle}`).then((response) => {
          if (!response.ok) throw new Error("GitHub user unavailable");
          return response.json();
        })
      : Promise.resolve(null),
    githubHandle
      ? fetch(
          `https://api.github.com/users/${githubHandle}/repos?per_page=100&sort=updated`
        ).then((response) => {
          if (!response.ok) throw new Error("GitHub repos unavailable");
          return response.json();
        })
      : Promise.resolve(null),
  ]);

  const profiles = {};

  if (leetcodeHandle && leetcodeResult.status === "fulfilled") {
    const data = leetcodeResult.value;
    profiles.leetcode = {
      live: true,
      handle: leetcodeHandle,
      url: getCodingProfileUrl("leetcode", leetcodeHandle),
      solved: data.totalSolved ?? data.solvedProblem ?? 0,
      easy: data.easySolved ?? 0,
      medium: data.mediumSolved ?? 0,
      hard: data.hardSolved ?? 0,
      submissions: data.totalSubmissions?.[0]?.submissions ?? null,
      ranking: data.ranking ?? null,
      streak: data.streak ?? null,
      activeDays: data.totalActiveDays ?? null,
    };
  }

  if (githubHandle && githubResult.status === "fulfilled") {
    const user = githubResult.value;
    const repos =
      reposResult.status === "fulfilled" && Array.isArray(reposResult.value)
        ? reposResult.value
        : [];

    const languages = repos.reduce((accumulator, repo) => {
      if (!repo?.language) return accumulator;
      accumulator[repo.language] = (accumulator[repo.language] || 0) + 1;
      return accumulator;
    }, {});

    profiles.github = {
      live: true,
      handle: githubHandle,
      url: user.html_url || getCodingProfileUrl("github", githubHandle),
      name: user.name || null,
      bio: user.bio || null,
      repos: user.public_repos ?? repos.length,
      followers: user.followers ?? null,
      following: user.following ?? null,
      stars: repos.reduce(
        (total, repo) => total + (repo.stargazers_count || 0),
        0
      ),
      forks: repos.reduce((total, repo) => total + (repo.forks_count || 0), 0),
      languages: Object.entries(languages)
        .map(([name, count]) => ({ name, count }))
        .sort((first, second) => second.count - first.count)
        .slice(0, 5),
      createdAt: user.created_at || null,
      updatedAt: repos[0]?.pushed_at || repos[0]?.updated_at || null,
    };
  }

  if (!profiles.leetcode && !profiles.github) {
    throw new Error("No coding profile could be refreshed");
  }

  return {
    ok: true,
    fetchedAt: new Date().toISOString(),
    profiles,
  };
};

export const fetchCodingStats = async (codingProfiles, signal) => {
  const handles = getCodingHandles(codingProfiles);

  if (!Object.keys(handles).length) {
    throw new Error("No coding handles configured");
  }

  try {
    const params = new URLSearchParams(handles);
    const separator = CODING_ENDPOINT.includes("?") ? "&" : "?";
    const response = await fetch(
      `${CODING_ENDPOINT}${separator}${params.toString()}`,
      { signal }
    );
    if (!response.ok) throw new Error(`Coding endpoint responded ${response.status}`);

    const payload = await response.json();
    const hasProfile = PROFILE_KEYS.some((key) => payload?.profiles?.[key]);
    if (!hasProfile) throw new Error("Coding endpoint returned no profiles");

    return payload;
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    return fetchDirectStats(codingProfiles);
  }
};
