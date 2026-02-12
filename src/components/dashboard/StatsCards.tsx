"use client";

import Card from "@/components/ui/Card";

interface StatsCardsProps {
  totalToday: number;
  activeNow: number;
  avgHours: number;
}

export default function StatsCards({ totalToday, activeNow, avgHours }: StatsCardsProps) {
  const stats = [
    {
      label: "Check-Ins Today",
      value: totalToday,
      icon: (
        <svg className="w-5 h-5 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <path d="M9 14l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      barColor: "bg-[#2BB965]",
    },
    {
      label: "Currently Active",
      value: activeNow,
      icon: (
        <svg className="w-5 h-5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="9" y1="9" x2="9.01" y2="9" strokeLinecap="round" />
          <line x1="15" y1="9" x2="15.01" y2="9" strokeLinecap="round" />
        </svg>
      ),
      barColor: "bg-emerald-500",
    },
    {
      label: "Avg Hours",
      value: avgHours.toFixed(1) + "h",
      icon: (
        <svg className="w-5 h-5 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      barColor: "bg-amber-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} glass className="p-5">
          <div className="flex items-center justify-between mb-3">
            {stat.icon}
            <div className={`w-10 h-1 rounded-full ${stat.barColor}`} />
          </div>
          <p className="text-2xl font-bold text-black">{stat.value}</p>
          <p className="text-sm text-[#666] mt-1">{stat.label}</p>
        </Card>
      ))}
    </div>
  );
}
