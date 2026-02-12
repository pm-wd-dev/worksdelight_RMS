"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function TodayStats() {
  const [present, setPresent] = useState(0);
  const [onLeave, setOnLeave] = useState(0);
  const [avgHours, setAvgHours] = useState(0);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Present today — count unique employees
    const { data: attendanceData } = await supabase
      .from("attendance")
      .select("employee_id")
      .gte("check_in_time", today.toISOString());

    if (attendanceData) {
      const uniqueEmployees = new Set(attendanceData.map((r) => r.employee_id));
      setPresent(uniqueEmployees.size);
    }

    // On leave today — gracefully handle missing table
    try {
      const todayStr = today.toISOString().split("T")[0];
      const { count: leaveCount, error } = await supabase
        .from("leave_requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "approved")
        .lte("start_date", todayStr)
        .gte("end_date", todayStr);
      if (!error) setOnLeave(leaveCount || 0);
    } catch {
      // leave_requests table may not exist yet
    }

    // Avg hours (completed records today)
    const { data: completed } = await supabase
      .from("attendance")
      .select("total_hours")
      .gte("check_in_time", today.toISOString())
      .not("total_hours", "is", null);

    if (completed && completed.length > 0) {
      const total = completed.reduce((sum, r) => sum + (r.total_hours || 0), 0);
      setAvgHours(Math.round((total / completed.length) * 10) / 10);
    }
  }

  const stats = [
    { label: "Present Today", value: present, color: "text-[#2BB965]", bg: "bg-[#E8F8EE]" },
    { label: "On Leave", value: onLeave, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Avg Hours", value: `${avgHours}h`, color: "text-blue-600", bg: "bg-blue-50" },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-white border border-[#E5E7EB] rounded-2xl p-4 text-center">
          <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          <p className="text-xs text-[#666] mt-1">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
