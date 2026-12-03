const SEGMENTS = [
  { key: "easy", label: "Easy", color: "#c9f26c" },
  { key: "medium", label: "Medium", color: "rgba(244, 243, 238, 0.62)" },
  { key: "hard", label: "Hard", color: "#71883f" },
];

export default function DifficultyRing({
  easy = 0,
  medium = 0,
  hard = 0,
  size = 160,
  stroke = 10,
  gap = 6,
  className = "",
  children,
}) {
  const values = { easy, medium, hard };
  const total = easy + medium + hard;
  const center = size / 2;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  return (
    <div
      className={`difficulty-ring ${className}`.trim()}
      style={{ "--ring-size": `${size}px` }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(244, 243, 238, 0.08)"
          strokeWidth={stroke}
        />
        {total > 0
          ? SEGMENTS.map((segment) => {
              const count = values[segment.key] || 0;
              if (!count) return null;

              const length = (count / total) * circumference;
              const dash = Math.max(length - gap, 0.5);
              const element = (
                <circle
                  key={segment.key}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={-offset}
                  transform={`rotate(-90 ${center} ${center})`}
                />
              );

              offset += length;
              return element;
            })
          : null}
      </svg>
      {children ? <div className="difficulty-ring__center">{children}</div> : null}
    </div>
  );
}
