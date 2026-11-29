import React from "react";
import { CareerTrackId } from "@/types/career";

export function RoleAvatar({
  trackId,
  size = 64,
}: {
  trackId: CareerTrackId;
  size?: number;
}) {
  const configs: Record<
    CareerTrackId,
    { bg: string; visor: string; badge: string; label: string }
  > = {
    fullstack: { bg: "#FACC15", visor: "#111827", badge: "#38BDF8", label: "</>" },
    aiml: { bg: "#38BDF8", visor: "#111827", badge: "#FACC15", label: "AI" },
    cybersecurity: { bg: "#FB7185", visor: "#111827", badge: "#FEF08A", label: "SEC" },
    datascience: { bg: "#34D399", visor: "#111827", badge: "#FACC15", label: "DATA" },
    "cloud-devops": { bg: "#C084FC", visor: "#111827", badge: "#38BDF8", label: "OPS" },
    sde: { bg: "#FB923C", visor: "#111827", badge: "#FEF08A", label: "SDE" },
  };

  const c = configs[trackId] || configs.fullstack;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      {/* Comic Panel Frame */}
      <rect
        x="4"
        y="4"
        width="72"
        height="72"
        rx="14"
        fill={c.bg}
        stroke="#111827"
        strokeWidth="4"
      />
      {/* Shoulders / Suit */}
      <path
        d="M18 74C18 60 28 53 40 53C52 53 62 60 62 74"
        fill="#FFFFFF"
        stroke="#111827"
        strokeWidth="3.5"
      />
      {/* Head */}
      <circle
        cx="40"
        cy="34"
        r="16"
        fill="#FDE68A"
        stroke="#111827"
        strokeWidth="3.5"
      />
      {/* Hero Visor / Glasses */}
      <rect
        x="26"
        y="28"
        width="28"
        height="10"
        rx="5"
        fill={c.visor}
      />
      <circle cx="33" cy="33" r="2" fill="#FFFFFF" />
      <circle cx="47" cy="33" r="2" fill="#FFFFFF" />
      {/* Chest Emblem */}
      <rect
        x="27"
        y="59"
        width="26"
        height="12"
        rx="4"
        fill={c.badge}
        stroke="#111827"
        strokeWidth="2.5"
      />
      <text
        x="40"
        y="68"
        textAnchor="middle"
        fill="#111827"
        fontSize="8"
        fontWeight="900"
        fontFamily="monospace"
      >
        {c.label}
      </text>
    </svg>
  );
}