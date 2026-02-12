"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import AdminGuard from "@/components/auth/AdminGuard";
import AttendanceMuster from "@/components/attendance/AttendanceMuster";
import MonthSelector from "@/components/attendance/MonthSelector";
import Select from "@/components/ui/Select";
import type { Department } from "@/lib/types";

export default function MusterPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState<string>("");

  useEffect(() => {
    supabase.from("departments").select("*").order("name").then(({ data }) => {
      if (data) setDepartments(data as Department[]);
    });
  }, []);

  return (
    <AdminGuard>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-black">Attendance Muster</h2>
            <p className="text-sm text-[#666]">Monthly attendance overview for all employees</p>
          </div>
          <div className="flex items-center gap-4">
            <MonthSelector year={year} month={month} onChange={(y, m) => { setYear(y); setMonth(m); }} />
            <Select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="!w-auto min-w-[150px]"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </Select>
          </div>
        </div>

        <AttendanceMuster year={year} month={month} departmentId={departmentId || undefined} />
      </div>
    </AdminGuard>
  );
}
