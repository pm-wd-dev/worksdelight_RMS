"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";

interface Stats {
  totalEmployees: number;
  todayCheckIns: number;
  activeNow: number;
  avgHours: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalEmployees: 0,
    todayCheckIns: 0,
    activeNow: 0,
    avgHours: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [empResult, attendanceResult] = await Promise.all([
        supabase.from("employees").select("id", { count: "exact", head: true }),
        supabase
          .from("attendance")
          .select("check_out_time, total_hours")
          .gte("check_in_time", today.toISOString()),
      ]);

      const records = attendanceResult.data || [];
      const active = records.filter((r) => !r.check_out_time).length;
      const completed = records.filter((r) => r.total_hours);
      const avg =
        completed.length > 0
          ? completed.reduce((sum: number, r: { total_hours: number }) => sum + (r.total_hours || 0), 0) / completed.length
          : 0;

      setStats({
        totalEmployees: empResult.count || 0,
        todayCheckIns: records.length,
        activeNow: active,
        avgHours: avg,
      });
      setLoading(false);
    }
    fetchStats();
  }, []);

  const statCards = [
    {
      label: "Total Employees",
      value: stats.totalEmployees,
      icon: (
        <svg className="w-5 h-5 text-[#2BB965]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      label: "Today's Check-Ins",
      value: stats.todayCheckIns,
      icon: (
        <svg className="w-5 h-5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <path d="M9 14l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      label: "Active Now",
      value: stats.activeNow,
      icon: (
        <svg className="w-5 h-5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      label: "Avg Hours Today",
      value: stats.avgHours.toFixed(1) + "h",
      icon: (
        <svg className="w-5 h-5 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M18 20V10M12 20V4M6 20v-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ];

  if (loading) {
    return <p className="text-[#999] py-8 text-center">Loading stats...</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat) => (
        <Card key={stat.label} glass className="p-5">
          <div className="flex items-center gap-3 mb-3">
            {stat.icon}
            <span className="text-sm text-[#666]">{stat.label}</span>
          </div>
          <p className="text-2xl font-bold text-black">{stat.value}</p>
        </Card>
      ))}
    </div>
  );
}
