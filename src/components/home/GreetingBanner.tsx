"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";

type TimeOfDay = "morning" | "afternoon" | "evening" | "night";

function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 20) return "evening";
  return "night";
}

function getGreeting(tod: TimeOfDay): string {
  switch (tod) {
    case "morning": return "Good Morning";
    case "afternoon": return "Good Afternoon";
    case "evening": return "Good Evening";
    case "night": return "Good Night";
  }
}

/* ── Theme config per time-of-day ── */
const themes: Record<TimeOfDay, {
  bg: string;
  heading: string;
  sub: string;
  accent: string;
  sun: { bg: string; glow: string };
  cloud: string;
}> = {
  morning: {
    bg: "linear-gradient(135deg, #FFF7ED 0%, #FEF3C7 40%, #E0F2FE 100%)",
    heading: "#1C1917",
    sub: "#78716C",
    accent: "#F59E0B",
    sun: { bg: "radial-gradient(circle at 40% 40%, #FEF3C7, #FBBF24 60%, #F59E0B)", glow: "rgba(251,191,36,0.25)" },
    cloud: "rgba(255,255,255,0.7)",
  },
  afternoon: {
    bg: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 40%, #E0F2FE 100%)",
    heading: "#0F172A",
    sub: "#64748B",
    accent: "#3B82F6",
    sun: { bg: "radial-gradient(circle at 40% 40%, #FEF9C3, #FACC15 60%, #EAB308)", glow: "rgba(234,179,8,0.2)" },
    cloud: "rgba(255,255,255,0.6)",
  },
  evening: {
    bg: "linear-gradient(135deg, #1E1B4B 0%, #4C1D95 40%, #7C2D12 100%)",
    heading: "#FFFFFF",
    sub: "rgba(255,255,255,0.65)",
    accent: "#F97316",
    sun: { bg: "radial-gradient(circle at 40% 40%, #FED7AA, #FB923C 60%, #EA580C)", glow: "rgba(249,115,22,0.3)" },
    cloud: "rgba(255,255,255,0.08)",
  },
  night: {
    bg: "linear-gradient(135deg, #0F172A 0%, #1E1B4B 50%, #1E293B 100%)",
    heading: "#F8FAFC",
    sub: "rgba(248,250,252,0.55)",
    accent: "#A78BFA",
    sun: { bg: "radial-gradient(circle at 55% 35%, #FFF9DB, #E8DFC4 60%, #C9BEA0)", glow: "rgba(255,255,255,0.12)" },
    cloud: "rgba(255,255,255,0.05)",
  },
};

/* ── Sun / Moon ── */
function CelestialBody({ tod }: { tod: TimeOfDay }) {
  const t = themes[tod];
  const isMoon = tod === "night";
  const size = isMoon ? 48 : 56;

  return (
    <div
      className="absolute z-[1]"
      style={{
        right: 32,
        top: "50%",
        transform: "translateY(-50%)",
        width: size,
        height: size,
        animation: "float 6s ease-in-out infinite",
      }}
    >
      {/* Glow ring */}
      <div
        className="absolute rounded-full"
        style={{
          inset: -16,
          background: `radial-gradient(circle, ${t.sun.glow} 0%, transparent 70%)`,
          animation: "glow-pulse 4s ease-in-out infinite",
        }}
      />
      {/* Body */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: t.sun.bg,
          boxShadow: `0 0 24px ${t.sun.glow}`,
        }}
      />
      {/* Moon crescent shadow */}
      {isMoon && (
        <div
          className="absolute rounded-full"
          style={{
            width: size * 0.75,
            height: size * 0.75,
            top: -4,
            right: -6,
            background: "#0F172A",
            opacity: 0.6,
          }}
        />
      )}
    </div>
  );
}

/* ── Minimal cloud ── */
function CloudShape({ style, color }: { style: React.CSSProperties; color: string }) {
  return (
    <div className="absolute z-[1]" style={style}>
      <svg width="80" height="28" viewBox="0 0 80 28" fill="none">
        <ellipse cx="24" cy="20" rx="16" ry="8" fill={color} />
        <ellipse cx="40" cy="14" rx="14" ry="11" fill={color} />
        <ellipse cx="56" cy="18" rx="14" ry="8" fill={color} />
      </svg>
    </div>
  );
}

/* ── Stars ── */
function Stars() {
  const stars = [
    { x: "15%", y: "25%", s: 2, d: 0 },
    { x: "30%", y: "12%", s: 1.5, d: 0.6 },
    { x: "50%", y: "30%", s: 2, d: 1.2 },
    { x: "65%", y: "18%", s: 1.5, d: 0.3 },
    { x: "80%", y: "35%", s: 1, d: 1.8 },
    { x: "10%", y: "60%", s: 1, d: 0.9 },
    { x: "42%", y: "55%", s: 1.5, d: 1.5 },
  ];

  return (
    <>
      {stars.map((s, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-white z-[1]"
          style={{
            left: s.x,
            top: s.y,
            width: s.s,
            height: s.s,
            animation: `twinkle ${2.5 + s.d}s ease-in-out infinite`,
            animationDelay: `${s.d}s`,
          }}
        />
      ))}
    </>
  );
}

export default function GreetingBanner() {
  const { profile, user } = useAuth();
  const [hour, setHour] = useState(new Date().getHours());

  useEffect(() => {
    const interval = setInterval(() => setHour(new Date().getHours()), 60000);
    return () => clearInterval(interval);
  }, []);

  const tod = getTimeOfDay(hour);
  const greeting = getGreeting(tod);
  const t = themes[tod];
  const name = profile?.full_name?.split(" ")[0] || "there";
  const dateStr = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const initials = (profile?.full_name || user?.email || "U")
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className="relative overflow-hidden rounded-2xl"
      style={{ background: t.bg, minHeight: 152 }}
    >
      {/* Decorative elements */}
      <CelestialBody tod={tod} />

      {tod === "night" && <Stars />}

      <CloudShape
        color={t.cloud}
        style={{ top: 14, left: "55%", animation: "drift 12s ease-in-out infinite" }}
      />
      {tod !== "night" && (
        <CloudShape
          color={t.cloud}
          style={{ bottom: 16, left: "30%", animation: "drift 16s ease-in-out infinite", animationDelay: "3s" }}
        />
      )}

      {/* Content */}
      <div
        className="relative z-10 px-7 py-8 flex items-center gap-5"
        style={{ animation: "greeting-enter 0.5s ease-out" }}
      >
        {/* Avatar */}
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold shrink-0"
          style={{
            background: tod === "evening" || tod === "night"
              ? "rgba(255,255,255,0.15)"
              : "rgba(0,0,0,0.06)",
            color: t.heading,
            backdropFilter: "blur(8px)",
            border: `1.5px solid ${tod === "evening" || tod === "night" ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.06)"}`,
          }}
        >
          {initials}
        </div>

        <div className="min-w-0">
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: t.heading }}
          >
            {greeting}, {name}!
          </h1>
          <p
            className="text-sm mt-1 font-medium"
            style={{ color: t.sub }}
          >
            {dateStr}
          </p>
        </div>
      </div>
    </div>
  );
}
