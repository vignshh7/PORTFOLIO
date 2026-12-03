import { ArrowUpRight, Code2 } from "lucide-react";
import {
  formatNumber,
  formatPercent,
  formatRelativeTime,
  getDifficultyTotal,
} from "../lib/coding";
import { GithubIcon } from "../lib/icons";
import DifficultyRing from "./DifficultyRing";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const DIFFICULTIES = [
  { key: "easy", label: "Easy", color: "#c9f26c" },
  { key: "medium", label: "Medium", color: "rgba(244, 243, 238, 0.66)" },
  { key: "hard", label: "Hard", color: "#71883f" },
];

const STATUS_LABEL = {
  live: "Live",
  cached: "Cached",
  loading: "Syncing",
  fallback: "Snapshot",
};

export default function Coding({ coding, status = "loading", fetchedAt }) {
  const leetcode = coding?.leetcode || {};
  const github = coding?.github || {};
  const total = getDifficultyTotal(leetcode);
  const languages = github.languages?.length ? github.languages : [];
  const maxLanguage = Math.max(...languages.map((item) => item.count), 1);
  const percentile = leetcode.topPercentage
    ? Math.max(4, Math.min(100, 100 - Number(leetcode.topPercentage)))
    : 0;
  const joinedYear = github.createdAt
    ? new Date(github.createdAt).getFullYear()
    : null;

  return (
    <section className="section coding" id="coding">
      <div className="container">
        <SectionHeading
          index="03"
          kicker="Live telemetry"
          title="Coding, in numbers"
          subtitle="Ratings, streaks and solved problems pulled from my public coding profiles — refreshed automatically, not hard-coded into the layout."
        />

        <div className="coding__grid">
          <Reveal className="coding-card coding-card--solved" y={20}>
            <div className="coding-card__head">
              <span className="coding-card__platform">
                <span className="coding-card__platform-icon">
                  <Code2 size={17} strokeWidth={1.9} aria-hidden="true" />
                </span>
                LeetCode
                <span className="coding-card__handle">@{leetcode.handle}</span>
              </span>
              <span className={`live-badge live-badge--${status}`}>
                <span className="live-dot" aria-hidden="true" />
                {STATUS_LABEL[status] || "Snapshot"}
              </span>
            </div>

            <div className="coding__solved">
              <DifficultyRing
                easy={leetcode.easy || 0}
                medium={leetcode.medium || 0}
                hard={leetcode.hard || 0}
                size={196}
                stroke={13}
                gap={9}
                className="coding__ring"
              >
                <strong>{formatNumber(leetcode.solved)}</strong>
                <span>problems solved</span>
              </DifficultyRing>

              <div className="coding__difficulty-list">
                {DIFFICULTIES.map((difficulty) => {
                  const count = leetcode[difficulty.key] || 0;
                  const share = total ? (count / total) * 100 : 0;

                  return (
                    <div className="coding__difficulty" key={difficulty.key}>
                      <div className="coding__difficulty-top">
                        <span>{difficulty.label}</span>
                        <strong>{formatNumber(count)}</strong>
                      </div>
                      <span className="coding__bar" aria-hidden="true">
                        <span
                          style={{
                            width: `${share}%`,
                            background: difficulty.color,
                          }}
                        />
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="coding-card__foot">
              <span>
                Acceptance <strong>{formatPercent(leetcode.acceptance)}</strong>
              </span>
              <span>
                Active days <strong>{formatNumber(leetcode.activeDays)}</strong>
              </span>
              <a
                href={leetcode.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open LeetCode profile for ${leetcode.handle}`}
              >
                @{leetcode.handle}
                <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <Reveal className="coding-card coding-card--rating" delay={0.08} y={20}>
            <span className="coding-card__eyebrow">Contest rating</span>
            <strong className="coding__mega">
              {leetcode.rating ? formatNumber(leetcode.rating) : "—"}
            </strong>

            <div className="coding__percentile">
              <span className="coding__percentile-track" aria-hidden="true">
                <span style={{ width: `${percentile}%` }} />
              </span>
              <p>
                Top <strong>{formatPercent(leetcode.topPercentage)}</strong>{" "}
                worldwide
              </p>
            </div>

            <div className="coding__split">
              <div>
                <strong>{formatNumber(leetcode.contests)}</strong>
                <span>contests</span>
              </div>
              <div>
                <strong>{formatNumber(leetcode.streak)}</strong>
                <span>day streak</span>
              </div>
              <div>
                <strong>
                  {leetcode.globalRanking
                    ? `#${formatNumber(leetcode.globalRanking)}`
                    : "—"}
                </strong>
                <span>global rank</span>
              </div>
            </div>
          </Reveal>

          <Reveal className="coding-card coding-card--github" delay={0.16} y={20}>
            <div className="coding-card__head">
              <span className="coding-card__platform">
                <span className="coding-card__platform-icon">
                  <GithubIcon size={17} aria-hidden="true" />
                </span>
                GitHub
                <span className="coding-card__handle">@{github.handle}</span>
              </span>
              <span className={`live-badge live-badge--${status}`}>
                <span className="live-dot" aria-hidden="true" />
                {STATUS_LABEL[status] || "Snapshot"}
              </span>
            </div>

            <div className="coding__github-main">
              <strong>{formatNumber(github.repos)}</strong>
              <span>public repositories</span>
            </div>

            {languages.length ? (
              <div className="coding__languages">
                {languages.map((language) => (
                  <div className="coding__language" key={language.name}>
                    <span>{language.name}</span>
                    <span className="coding__language-track" aria-hidden="true">
                      <span
                        style={{
                          width: `${(language.count / maxLanguage) * 100}%`,
                        }}
                      />
                    </span>
                    <em>{language.count}</em>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="coding-card__foot">
              <span>
                Followers <strong>{formatNumber(github.followers)}</strong>
              </span>
              <span>
                Joined <strong>{joinedYear || "—"}</strong>
              </span>
              <a
                href={github.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open GitHub profile for ${github.handle}`}
              >
                @{github.handle}
                <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>

        <p className="coding__sync">
          <span className={`live-dot live-dot--${status}`} aria-hidden="true" />
          {status === "live"
            ? "Fetched live from LeetCode and GitHub"
            : status === "cached"
              ? "Served from a cached sync"
              : "Showing the last synced snapshot"}
          <span aria-hidden="true">·</span>
          <span>Synced {formatRelativeTime(fetchedAt)}</span>
        </p>
      </div>
    </section>
  );
}
