"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import MonthSelector from "./MonthSelector";

interface AttendanceRow {
  id: string;
  employee_id: string;
  check_in_time: string;
  check_out_time: string | null;
  total_hours: number | null;
}

export default function MyAttendanceLog() {
  const { profile } = useAuth();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [records, setRecords] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecords();
  }, [profile, year, month]);

  async function fetchRecords() {
    if (!profile) return;
    setLoading(true);

    const { data: emp } = await supabase
      .from("employees")
      .select("id")
      .eq("email", profile.email)
      .limit(1);

    if (!emp || emp.length === 0) {
      setLoading(false);
      return;
    }

    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0, 23, 59, 59);

    const { data } = await supabase
      .from("attendance")
      .select("id, employee_id, check_in_time, check_out_time, total_hours")
      .eq("employee_id", emp[0].id)
      .gte("check_in_time", startDate.toISOString())
      .lte("check_in_time", endDate.toISOString())
      .order("check_in_time", { ascending: false });

    setRecords((data as AttendanceRow[]) || []);
    setLoading(false);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-black">My Attendance Log</h3>
        <MonthSelector year={year} month={month} onChange={(y, m) => { setYear(y); setMonth(m); }} />
      </div>

      <Card glass className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#666]">Loading...</div>
        ) : records.length === 0 ? (
          <EmptyState message="No records found" description="No attendance records for this month" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F9F9F9]">
                  <th className="text-left px-4 py-3 font-medium text-[#666]">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-[#666]">Check In</th>
                  <th className="text-left px-4 py-3 font-medium text-[#666]">Check Out</th>
                  <th className="text-left px-4 py-3 font-medium text-[#666]">Hours</th>
                  <th className="text-left px-4 py-3 font-medium text-[#666]">Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-b border-[#E5E7EB] last:border-0">
                    <td className="px-4 py-3 text-black">
                      {new Date(r.check_in_time).toLocaleDateString("en-IN", { day: "2-digit", month: "short", weekday: "short" })}
                    </td>
                    <td className="px-4 py-3 text-black">
                      {new Date(r.check_in_time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="px-4 py-3 text-black">
                      {r.check_out_time
                        ? new Date(r.check_out_time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-black font-medium">
                      {r.total_hours ? `${r.total_hours.toFixed(1)}h` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {r.check_out_time ? (
                        <Badge variant="neutral">Completed</Badge>
                      ) : (
                        <Badge variant="success">Active</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
