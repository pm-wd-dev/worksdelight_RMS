"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { AttendanceRecord } from "@/lib/types";
import StatsCards from "@/components/dashboard/StatsCards";
import AttendanceTable from "@/components/dashboard/AttendanceTable";
import Button from "@/components/ui/Button";

export default function AttendanceView() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"today" | "week" | "all">("today");

  useEffect(() => {
    fetchRecords();
  }, [filter]);

  async function fetchRecords() {
    setLoading(true);
    let query = supabase
      .from("attendance")
      .select("*, employees(name, department)")
      .order("check_in_time", { ascending: false });

    if (filter === "today") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      query = query.gte("check_in_time", today.toISOString());
    } else if (filter === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      query = query.gte("check_in_time", weekAgo.toISOString());
    }

    const { data } = await query;
    setRecords((data as AttendanceRecord[]) || []);
    setLoading(false);
  }

  const totalToday = records.length;
  const activeNow = records.filter((r) => !r.check_out_time).length;
  const completedRecords = records.filter((r) => r.total_hours);
  const avgHours =
    completedRecords.length > 0
      ? completedRecords.reduce((sum, r) => sum + (r.total_hours || 0), 0) / completedRecords.length
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(["today", "week", "all"] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? "primary" : "ghost"}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f === "today" ? "Today" : f === "week" ? "This Week" : "All Time"}
          </Button>
        ))}
      </div>

      <StatsCards totalToday={totalToday} activeNow={activeNow} avgHours={avgHours} />
      <AttendanceTable records={records} loading={loading} />
    </div>
  );
}
