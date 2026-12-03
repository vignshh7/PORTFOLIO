/* eslint-disable react-refresh/only-export-components */
import {
  Award,
  BarChart3,
  BrainCircuit,
  Code2,
  Copy,
  Database,
  Eye,
  Handshake,
  Layers3,
  Lightbulb,
  Mail,
  MapPin,
  ReceiptText,
  Sparkles,
  Trophy,
  Video,
  Wallet,
  Wrench,
} from "lucide-react";

const brandIcon = (path, label) =>
  function BrandIcon(props) {
    const { size = 24, className, ...rest } = props;
    delete rest.strokeWidth;

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : "true"}
        {...rest}
      >
        <path d={path} />
      </svg>
    );
  };

export const GithubIcon = brandIcon(
  "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
);

export const LinkedinIcon = brandIcon(
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"
);

const has = (value, needle) => String(value || "").toLowerCase().includes(needle);

export const getContactIcon = (item) => {
  const iconClass = item?.iconClass || "";
  const label = item?.label || "";

  if (has(iconClass, "envelope") || has(label, "mail")) return Mail;
  if (has(iconClass, "linkedin") || has(label, "linkedin")) return LinkedinIcon;
  if (has(iconClass, "github") || has(label, "github")) return GithubIcon;
  if (has(iconClass, "map-marker") || item?.type === "location") return MapPin;
  if (has(iconClass, "code") || has(label, "leetcode")) return Code2;
  return Sparkles;
};

export const getAchievementIcon = (iconClass) => {
  const value = String(iconClass || "").toLowerCase();
  if (value.includes("trophy")) return Trophy;
  if (value.includes("handshake")) return Handshake;
  if (value.includes("award")) return Award;
  if (value.includes("lightbulb")) return Lightbulb;
  return Sparkles;
};

export const getSkillCategoryIcon = (label) => {
  const value = String(label || "").toLowerCase();
  if (value.includes("language")) return Code2;
  if (value.includes("machine") || value.includes("learning") || value.includes(" ai")) {
    return BrainCircuit;
  }
  if (value.includes("data") || value.includes("database")) return BarChart3;
  if (value.includes("tool") || value.includes("platform")) return Wrench;
  if (value.includes("front") || value.includes("web")) return Layers3;
  return Database;
};

export const getProjectIcon = (project) => {
  const text = `${project?.title || ""} ${(project?.tags || []).join(" ")}`;

  if (has(text, "finance") || has(text, "billing") || has(text, "payment")) {
    return Wallet;
  }
  if (has(text, "iris") || has(text, "diabetes") || has(text, "medical")) {
    return Eye;
  }
  if (has(text, "cctv") || has(text, "video") || has(text, "violence")) {
    return Video;
  }
  if (has(text, "inventory") || has(text, "report")) return ReceiptText;
  if (has(text, "mobile") || has(text, "app")) return Layers3;
  return Code2;
};

export const getCtaIcon = (label, isDownload) => {
  if (isDownload || has(label, "resume")) return "download";
  if (has(label, "work") || has(label, "project")) return "work";
  if (has(label, "touch") || has(label, "contact") || has(label, "talk")) return "contact";
  return "arrow";
};

export { Copy };
