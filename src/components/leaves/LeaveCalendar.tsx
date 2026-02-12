"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import Calendar from "@/components/ui/Calendar";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import type { Holiday, LeaveRequest } from "@/lib/types";

export default function LeaveCalendar() {
  const { profile } = useAuth();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [teamLeaves, setTeamLeaves] = useState<(LeaveRequest & { employee_name: string })[]>([]);

  useEffect(() => {
    fetchData();
  }, [profile, year, month]);

  async function fetchData() {
    const monthStr = `${year}-${String(month + 1).padStart(2, "0")}`;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Holidays
    const { data: hols } = await supabase
      .from("holidays")
      .select("*")
      .gte("date", `${monthStr}-01`)
      .lte("date", `${monthStr}-${daysInMonth}`);
    if (hols) setHolidays(hols as Holiday[]);

    if (!profile) return;

    // My leaves
    const { data: emp } = await supabase
      .from("employees")
      .select("id")
      .eq("email", profile.email)
      .limit(1);

    if (emp && emp.length > 0) {
      const { data: myLeaves } = await supabase
        .from("leave_requests")
        .select("*, leave_types(name, code, color)")
        .eq("employee_id", emp[0].id)
        .eq("status", "approved")
        .lte("start_date", `${monthStr}-${daysInMonth}`)
        .gte("end_date", `${monthStr}-01`);
      if (myLeaves) setLeaves(myLeaves as LeaveRequest[]);
    }

    // Team leaves
    const { data: team } = await supabase
      .from("leave_requests")
      .select("*, leave_types(name, code, color), employees(name)")
      .eq("status", "approved")
      .lte("start_date", `${monthStr}-${daysInMonth}`)
      .gte("end_date", `${monthStr}-01`);

    if (team) {
      setTeamLeaves(
        team.map((t: Record<string, unknown>) => ({
          ...(t as unknown as LeaveRequest),
          employee_name: (t.employees as { name: string })?.name || "Unknown",
        }))
      );
    }
  }

  function isHoliday(date: Date): Holiday | undefined {
    const dateStr = date.toISOString().split("T")[0];
    return holidays.find((h) => h.date === dateStr);
  }

  function getMyLeaves(date: Date): LeaveRequest[] {
    const dateStr = date.toISOString().split("T")[0];
    return leaves.filter((l) => l.start_date <= dateStr && l.end_date >= dateStr);
  }

  function getTeamLeaves(date: Date): typeof teamLeaves {
    const dateStr = date.toISOString().split("T")[0];
    return teamLeaves.filter((l) => l.start_date <= dateStr && l.end_date >= dateStr);
  }

  return (
    <Card glass className="p-5">
      <Calendar
        year={year}
        month={month}
        onMonthChange={(y, m) => { setYear(y); setMonth(m); }}
        renderDay={(date) => {
          const holiday = isHoliday(date);
          const myLeavesForDay = getMyLeaves(date);
          const teamForDay = getTeamLeaves(date);
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;
          const isToday = date.toDateString() === new Date().toDateString();

          return (
            <div
              className={`w-full min-h-[60px] p-1 rounded-lg text-center ${
                isToday ? "ring-2 ring-[#2BB965]" : ""
              } ${holiday ? "bg-blue-50" : isWeekend ? "bg-gray-50" : myLeavesForDay.length > 0 ? "bg-amber-50" : ""}`}
            >
              <span className={`text-xs font-medium ${isWeekend ? "text-[#999]" : "text-black"}`}>
                {date.getDate()}
              </span>
              {holiday && (
                <p className="text-[8px] text-blue-600 truncate" title={holiday.name}>{holiday.name}</p>
              )}
              {myLeavesForDay.map((l) => (
                <div key={l.id} className="mt-0.5">
                  <span
                    className="text-[8px] px-1 py-0.5 rounded text-white font-medium"
                    style={{ backgroundColor: l.leave_types?.color || "#666" }}
                  >
                    {l.leave_types?.code}
                  </span>
                </div>
              ))}
              {teamForDay.length > 0 && myLeavesForDay.length === 0 && (
                <p className="text-[8px] text-[#999]">{teamForDay.length} on leave</p>
              )}
            </div>
          );
        }}
      />

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-3 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-blue-50 border border-blue-200 rounded" />
          <span className="text-[#666]">Holiday</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-amber-50 border border-amber-200 rounded" />
          <span className="text-[#666]">My Leave</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-gray-50 border border-gray-200 rounded" />
          <span className="text-[#666]">Weekend</span>
        </div>
      </div>
    </Card>
  );
}
