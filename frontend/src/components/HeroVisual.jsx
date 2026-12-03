import { motion as Motion, useReducedMotion } from "framer-motion";
import { formatNumber, getMaxRating } from "../lib/coding";

const RATING_CEILING = 3000;
const TICK_COUNT = 84;
const SIZE = 600;
const CENTER = SIZE / 2;
const RING_RADIUS = 208;

const PLATFORMS = [
  { key: "leetcode", label: "LeetCode", mark: "LC" },
  { key: "codechef", label: "CodeChef", mark: "CC" },
  { key: "codeforces", label: "Codeforces", mark: "CF" },
];

const clamp = (value, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

const float = (reduceMotion, distance, duration, delay = 0) =>
  reduceMotion
    ? undefined
    : {
        y: [0, -distance, 0],
        transition: {
          duration,
          delay,
          repeat: Infinity,
          ease: "easeInOut",
        },
      };

export default function HeroVisual({ coding }) {
  const reduceMotion = useReducedMotion();

  const profiles = PLATFORMS.map((platform) => {
    const profile = coding?.[platform.key] || {};
    return {
      ...platform,
      profile,
      handle: profile.handle || "",
      url: profile.url || "",
      maxRating: getMaxRating(profile),
    };
  });

  const topRating = Math.max(...profiles.map((item) => item.maxRating), 0);
  const ratingProgress = clamp(topRating / RATING_CEILING);
  const activeTicks = Math.round(ratingProgress * TICK_COUNT);

  return (
    <div
      className="hero-visual"
      role="group"
      aria-label="Competitive-programming profiles with maximum ratings"
    >
      <div className="hero-visual__grid" aria-hidden="true" />
      <div className="hero-visual__glow" aria-hidden="true" />

      <div className="dial">
        <span className="dial__halo" aria-hidden="true" />

        <svg
          className="dial__svg"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="dial-core-gradient" cx="50%" cy="38%" r="72%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.09" />
              <stop offset="62%" stopColor="#0a0c10" stopOpacity="0.94" />
            </radialGradient>
          </defs>

          <circle
            cx={CENTER}
            cy={CENTER}
            r="286"
            stroke="rgba(244, 243, 238, 0.05)"
            strokeDasharray="1 9"
          />
          <circle
            cx={CENTER}
            cy={CENTER}
            r="248"
            stroke="rgba(244, 243, 238, 0.08)"
          />

          <g className="dial__ticks">
            {Array.from({ length: TICK_COUNT }, (_, index) => {
              const angle = (index / TICK_COUNT) * 360;
              const on = index < activeTicks;

              return (
                <line
                  key={index}
                  x1={CENTER}
                  y1={on ? 30 : 34}
                  x2={CENTER}
                  y2={on ? 54 : 46}
                  transform={`rotate(${angle} ${CENTER} ${CENTER})`}
                  className={on ? "dial__tick dial__tick--on" : "dial__tick"}
                />
              );
            })}
          </g>

          <g className="dial__rotor">
            <circle
              cx={CENTER}
              cy={CENTER}
              r="236"
              stroke="rgba(201, 242, 108, 0.2)"
              strokeDasharray="3 22"
            />
            <circle
              cx={CENTER}
              cy={CENTER}
              r="236"
              stroke="rgba(201, 242, 108, 0.35)"
              strokeWidth="2"
              strokeDasharray="1 47"
              strokeLinecap="round"
            />
          </g>

          <circle
            cx={CENTER}
            cy={CENTER}
            r={RING_RADIUS}
            stroke="rgba(244, 243, 238, 0.07)"
            strokeWidth="3"
          />

          <circle
            cx={CENTER}
            cy={CENTER}
            r="156"
            fill="url(#dial-core-gradient)"
            stroke="rgba(244, 243, 238, 0.14)"
          />

          <circle
            cx={CENTER}
            cy={CENTER}
            r="156"
            stroke="rgba(201, 242, 108, 0.16)"
            strokeWidth="1"
            strokeDasharray="2 12"
            className="dial__core-orbit"
          />
        </svg>

        <div className="dial__core">
          <span className="dial__scan" aria-hidden="true" />
          <span className="dial__monogram">VV</span>
        </div>

        <span className="dial__node dial__node--rating" aria-hidden="true" />
        <span className="dial__node dial__node--solved" aria-hidden="true" />
      </div>

      <p className="hero-visual__caption">Coding statistics</p>

      {profiles.map((platform, index) => (
        <Motion.div
          key={platform.key}
          className={`platform platform--${platform.key}`}
          title={
            platform.handle
              ? `${platform.label} · @${platform.handle}`
              : platform.label
          }
          animate={float(reduceMotion, 7 + index * 1.5, 7.4 + index * 0.6, index * 0.35)}
        >
          <div className="platform__head">
            <span className="platform__mark" aria-hidden="true">
              {platform.mark}
            </span>
            <span className="platform__name">{platform.label}</span>
          </div>
          <strong className="platform__value">
            {platform.maxRating ? formatNumber(platform.maxRating) : "—"}
          </strong>
          <div className="platform__foot">
            <span className="platform__tag">Max rating</span>
          </div>
        </Motion.div>
      ))}
    </div>
  );
}
