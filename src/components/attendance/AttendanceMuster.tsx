"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import MusterCell from "./MusterCell";
import type { Employee } from "@/lib/types";

interface AttendanceMusterProps {
  year: number;
  month: number;
  departmentId?: string;
}

interface MusterRow {
  employee: Employee;
  days: Record<number, string>;
  summary: { P: number; A: number; L: number; H: number; WE: number };
}

export default function AttendanceMuster({ year, month, departmentId }: AttendanceMusterProps) {
  const [rows, setRows] = useState<MusterRow[]>([]);
  const [loading, setLoading] = useState(true);

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  useEffect(() => {
    computeMuster();
  }, [year, month, departmentId]);

  async function computeMuster() {
    setLoading(true);

    // Fetch employees
    let empQuery = supabase.from("employees").select("id, name, department, department_id").eq("is_active", true);
    if (departmentId) empQuery = empQuery.eq("department_id", departmentId);
    const { data: employees } = await empQuery;
    if (!employees) { setLoading(false); return; }

    // Fetch attendance for month
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0, 23, 59, 59);
    const { data: attendance } = await supabase
      .from("attendance")
      .select("employee_id, check_in_time")
      .gte("check_in_time", startDate.toISOString())
      .lte("check_in_time", endDate.toISOString());

    // Build attendance set: employee_id -> set of days present
    const attendanceMap: Record<string, Set<number>> = {};
    if (attendance) {
      for (const record of attendance) {
        const day = new Date(record.check_in_time).getDate();
        if (!attendanceMap[record.employee_id]) attendanceMap[record.employee_id] = new Set();
        attendanceMap[record.employee_id].add(day);
      }
    }

    // Fetch holidays for month
    const monthStr = `${year}-${String(month + 1).padStart(2, "0")}`;
    const { data: holidays } = await supabase
      .from("holidays")
      .select("date")
      .gte("date", `${monthStr}-01`)
      .lte("date", `${monthStr}-${daysInMonth}`);
    const holidayDays = new Set((holidays || []).map((h: { date: string }) => new Date(h.date).getDate()));

    // Fetch approved leaves for month
    const { data: leaves } = await supabase
      .from("leave_requests")
      .select("employee_id, start_date, end_date, leave_types(code)")
      .eq("status", "approved")
      .lte("start_date", `${monthStr}-${daysInMonth}`)
      .gte("end_date", `${monthStr}-01`);

    // Build leave map: employee_id -> day -> leave code
    const leaveMap: Record<string, Record<number, string>> = {};
    if (leaves) {
      for (const leave of leaves) {
        const empId = leave.employee_id as string;
        const leaveTypesData = leave.leave_types as unknown as { code: string } | null;
        const code = leaveTypesData?.code || "L";
        const start = new Date(leave.start_date as string);
        const end = new Date(leave.end_date as string);
        const current = new Date(Math.max(start.getTime(), startDate.getTime()));
        const limit = new Date(Math.min(end.getTime(), endDate.getTime()));
        while (current <= limit) {
          if (current.getMonth() === month) {
            if (!leaveMap[empId]) leaveMap[empId] = {};
            leaveMap[empId][current.getDate()] = code;
          }
          current.setDate(current.getDate() + 1);
        }
      }
    }

    // Compute rows
    const today = new Date();
    const currentDay = today.getFullYear() === year && today.getMonth() === month ? today.getDate() : daysInMonth;

    const result: MusterRow[] = (employees as Employee[]).map((emp) => {
      const days: Record<number, string> = {};
      const summary = { P: 0, A: 0, L: 0, H: 0, WE: 0 };

      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month, d);
        const dow = date.getDay();

        if (dow === 0 || dow === 6) {
          days[d] = "WE";
          summary.WE++;
        } else if (holidayDays.has(d)) {
          days[d] = "H";
          summary.H++;
        } else if (leaveMap[emp.id]?.[d]) {
          days[d] = leaveMap[emp.id][d];
          summary.L++;
        } else if (attendanceMap[emp.id]?.has(d)) {
          days[d] = "P";
          summary.P++;
        } else if (d <= currentDay) {
          days[d] = "A";
          summary.A++;
        } else {
          days[d] = "";
        }
      }

      return { employee: emp, days, summary };
    });

    setRows(result);
    setLoading(false);
  }

  if (loading) {
    return <div className="p-8 text-center text-sm text-[#666]">Loading muster...</div>;
  }

  return (
    <Card glass className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="text-xs">
          <thead>
            <tr className="bg-[#F9F9F9] border-b border-[#E5E7EB]">
              <th className="sticky left-0 bg-[#F9F9F9] px-3 py-2 text-left font-medium text-[#666] min-w-[150px]">Employee</th>
              {Array.from({ length: daysInMonth }, (_, i) => (
                <th key={i + 1} className="px-1 py-2 text-center font-medium text-[#666] w-8">{i + 1}</th>
              ))}
              <th className="px-2 py-2 text-center font-medium text-[#2BB965]">P</th>
              <th className="px-2 py-2 text-center font-medium text-red-500">A</th>
              <th className="px-2 py-2 text-center font-medium text-blue-500">L</th>
              <th className="px-2 py-2 text-center font-medium text-gray-500">H</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.employee.id} className="border-b border-[#E5E7EB] last:border-0">
                <td className="sticky left-0 bg-white px-3 py-2 font-medium text-black truncate max-w-[150px]">
                  {row.employee.name}
                </td>
                {Array.from({ length: daysInMonth }, (_, i) => (
                  <td key={i + 1} className="px-1 py-1 text-center">
                    {row.days[i + 1] ? <MusterCell code={row.days[i + 1]} /> : null}
                  </td>
                ))}
                <td className="px-2 py-2 text-center font-bold text-[#2BB965]">{row.summary.P}</td>
                <td className="px-2 py-2 text-center font-bold text-red-500">{row.summary.A}</td>
                <td className="px-2 py-2 text-center font-bold text-blue-500">{row.summary.L}</td>
                <td className="px-2 py-2 text-center font-bold text-gray-500">{row.summary.H}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
