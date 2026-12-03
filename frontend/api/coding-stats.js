/**
 * Live coding-profile telemetry.
 *
 * Served as a Vercel serverless function (and mirrored by the Vite dev
 * middleware) so the browser never has to deal with third-party CORS or
 * LeetCode's GraphQL restrictions.
 */

import process from "node:process";

const PLATFORM_KEYS = ["leetcode", "codechef", "codeforces", "github"];
const CACHE_TTL_MS = 30 * 60 * 1000;

const memoryCache = new Map();

const cleanHandle = (value) =>
  typeof value === "string" ? value.trim().replace(/^@/, "") : "";

const isSafeHandle = (handle) => /^[A-Za-z0-9_.-]{1,64}$/.test(handle);

/**
 * Handles arrive as query parameters from the frontend, which reads them from
 * the backend portfolio document. That keeps this route free of hardcoded
 * usernames while still normalizing/validating them before use.
 */
const readHandles = (request) => {
  let query = request?.query;

  if (!query || typeof query !== "object") {
    try {
      query = Object.fromEntries(
        new URL(request?.url || "/", "http://localhost").searchParams
      );
    } catch {
      query = {};
    }
  }

  return PLATFORM_KEYS.reduce((handles, key) => {
    const raw = Array.isArray(query[key]) ? query[key][0] : query[key];
    const handle = cleanHandle(raw);
    if (handle && isSafeHandle(handle)) handles[key] = handle;
    return handles;
  }, {});
};

const requestJson = async (url, options = {}, timeout = 9000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        accept: "application/json",
        "user-agent":
          "Mozilla/5.0 (compatible; VigneshPortfolio/1.0; +https://vigneshvenkatesan.vercel.app)",
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      throw new Error(`Upstream responded with ${response.status}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timer);
  }
};

const LEETCODE_QUERY = `
  query codingProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        ranking
        reputation
        realName
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
      }
      userCalendar {
        streak
        totalActiveDays
      }
    }
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
      topPercentage
    }
    userContestRankingHistory(username: $username) {
      attended
      rating
    }
  }
`;

const round = (value, digits = 0) => {
  if (!Number.isFinite(value)) return null;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

const fetchLeetCode = async (handle) => {
  const payload = await requestJson("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      referer: `https://leetcode.com/u/${handle}/`,
      origin: "https://leetcode.com",
    },
    body: JSON.stringify({
      query: LEETCODE_QUERY,
      variables: { username: handle },
      operationName: "codingProfile",
    }),
  });

  const user = payload?.data?.matchedUser;
  if (!user) throw new Error("LeetCode profile not found");

  const stats = user.submitStatsGlobal?.acSubmissionNum || [];
  const byDifficulty = Object.fromEntries(
    stats.map((entry) => [String(entry.difficulty).toLowerCase(), entry])
  );

  const solved = byDifficulty.all?.count ?? 0;
  const submissions = byDifficulty.all?.submissions ?? 0;
  const contest = payload?.data?.userContestRanking;
  const history = payload?.data?.userContestRankingHistory || [];
  const ratedHistory = history
    .filter((entry) => entry?.attended)
    .map((entry) => Number(entry.rating))
    .filter(Number.isFinite);
  const currentRating = contest?.rating ? round(contest.rating) : null;
  const maxRating = ratedHistory.length
    ? round(Math.max(...ratedHistory))
    : currentRating;

  return {
    live: true,
    handle,
    url: `https://leetcode.com/u/${handle}/`,
    solved,
    easy: byDifficulty.easy?.count ?? 0,
    medium: byDifficulty.medium?.count ?? 0,
    hard: byDifficulty.hard?.count ?? 0,
    submissions,
    acceptance: submissions ? round((solved / submissions) * 100, 1) : null,
    ranking: user.profile?.ranking ?? null,
    reputation: user.profile?.reputation ?? null,
    streak: user.userCalendar?.streak ?? null,
    activeDays: user.userCalendar?.totalActiveDays ?? null,
    rating: currentRating,
    maxRating,
    contests: contest?.attendedContestsCount ?? null,
    globalRanking: contest?.globalRanking ?? null,
    topPercentage: contest?.topPercentage ? round(contest.topPercentage, 2) : null,
  };
};

const fetchCodeforces = async (handle) => {
  const [info, submissions] = await Promise.all([
    requestJson(`https://codeforces.com/api/user.info?handles=${handle}`),
    requestJson(
      `https://codeforces.com/api/user.status?handle=${handle}&from=1&count=10000`
    ),
  ]);

  const user = info?.result?.[0];
  if (!user) throw new Error("Codeforces profile not found");

  const solved = new Set(
    (submissions?.result || [])
      .filter((entry) => entry?.verdict === "OK")
      .map(
        (entry) =>
          `${entry.problem?.contestId ?? "x"}-${entry.problem?.index ?? entry.problem?.name}`
      )
  ).size;

  return {
    live: true,
    handle,
    url: `https://codeforces.com/profile/${handle}`,
    rating: Number.isFinite(user.rating) ? round(user.rating) : null,
    maxRating: Number.isFinite(user.maxRating) ? round(user.maxRating) : null,
    rank: user.rank || null,
    maxRank: user.maxRank || null,
    solved,
  };
};

const fetchCodeChef = async (handle) => {
  const response = await fetch(`https://www.codechef.com/users/${handle}`, {
    headers: {
      accept: "text/html,application/xhtml+xml",
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36",
    },
  });

  if (!response.ok) throw new Error(`CodeChef responded with ${response.status}`);
  const html = await response.text();

  const highestMatch = html.match(/Highest Rating\s*([0-9]+)/i);
  const currentMatch = html.match(
    /class="rating-number"[^>]*>\s*([0-9]+)\s*</i
  );
  const solvedMatch = html.match(/Total Problems Solved:\s*([0-9]+)/i);

  const currentRating = currentMatch ? Number(currentMatch[1]) : null;
  const highestRating = highestMatch
    ? Number(highestMatch[1])
    : currentRating;

  if (!highestRating && !solvedMatch) {
    throw new Error("CodeChef profile could not be parsed");
  }

  return {
    live: true,
    handle,
    url: `https://www.codechef.com/users/${handle}`,
    rating: currentRating,
    maxRating: highestRating,
    solved: solvedMatch ? Number(solvedMatch[1]) : null,
  };
};

const fetchGitHub = async (handle) => {
  const token = process.env.GITHUB_TOKEN;
  const headers = token ? { authorization: `Bearer ${token}` } : {};

  const [user, repos] = await Promise.all([
    requestJson(`https://api.github.com/users/${handle}`, { headers }),
    requestJson(
      `https://api.github.com/users/${handle}/repos?per_page=100&sort=updated`,
      { headers }
    ),
  ]);

  const repoList = Array.isArray(repos) ? repos : [];
  const languages = repoList.reduce((accumulator, repo) => {
    if (!repo?.language) return accumulator;
    accumulator[repo.language] = (accumulator[repo.language] || 0) + 1;
    return accumulator;
  }, {});

  const languageList = Object.entries(languages)
    .map(([name, count]) => ({ name, count }))
    .sort((first, second) => second.count - first.count)
    .slice(0, 5);

  return {
    live: true,
    handle,
    url: user.html_url || `https://github.com/${handle}`,
    name: user.name || null,
    bio: user.bio || null,
    repos: user.public_repos ?? repoList.length,
    followers: user.followers ?? null,
    following: user.following ?? null,
    stars: repoList.reduce((total, repo) => total + (repo.stargazers_count || 0), 0),
    forks: repoList.reduce((total, repo) => total + (repo.forks_count || 0), 0),
    languages: languageList,
    createdAt: user.created_at || null,
    updatedAt: repoList[0]?.pushed_at || repoList[0]?.updated_at || null,
  };
};

const getCodingStats = async (handles) => {
  const cacheKey = `stats:${JSON.stringify(handles)}`;
  const cached = memoryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return { ...cached.value, cached: true };
  }

  const [leetcode, codechef, codeforces, github] = await Promise.allSettled([
    handles.leetcode ? fetchLeetCode(handles.leetcode) : Promise.resolve(null),
    handles.codechef ? fetchCodeChef(handles.codechef) : Promise.resolve(null),
    handles.codeforces
      ? fetchCodeforces(handles.codeforces)
      : Promise.resolve(null),
    handles.github ? fetchGitHub(handles.github) : Promise.resolve(null),
  ]);

  const unwrap = (result) => (result.status === "fulfilled" ? result.value : null);
  const reason = (result) =>
    result.status === "rejected"
      ? String(result.reason?.message || result.reason)
      : null;

  const value = {
    ok: true,
    fetchedAt: new Date().toISOString(),
    profiles: {
      leetcode: unwrap(leetcode),
      codechef: unwrap(codechef),
      codeforces: unwrap(codeforces),
      github: unwrap(github),
    },
    errors: {
      leetcode: reason(leetcode),
      codechef: reason(codechef),
      codeforces: reason(codeforces),
      github: reason(github),
    },
  };

  if (value.profiles.leetcode || value.profiles.codechef || value.profiles.codeforces) {
    memoryCache.set(cacheKey, { timestamp: Date.now(), value });
  }

  return value;
};

export default async function handler(request, response) {
  if (request.method && !["GET", "HEAD"].includes(request.method)) {
    response.statusCode = 405;
    response.setHeader("Allow", "GET, HEAD");
    response.end(JSON.stringify({ ok: false, error: "Method not allowed" }));
    return;
  }

  try {
    const handles = readHandles(request);

    if (!Object.keys(handles).length) {
      response.statusCode = 200;
      response.setHeader("Cache-Control", "no-store");
      response.setHeader("Content-Type", "application/json; charset=utf-8");
      response.end(
        JSON.stringify({
          ok: false,
          fetchedAt: new Date().toISOString(),
          profiles: {},
          error: "No coding handles were provided.",
        })
      );
      return;
    }

    const payload = await getCodingStats(handles);

    response.statusCode = 200;
    response.setHeader(
      "Cache-Control",
      "public, s-maxage=1800, stale-while-revalidate=86400"
    );
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.end(JSON.stringify(payload));
  } catch (error) {
    response.statusCode = 200;
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.end(
      JSON.stringify({
        ok: false,
        fetchedAt: new Date().toISOString(),
        profiles: {},
        error: String(error?.message || error),
      })
    );
  }
}
