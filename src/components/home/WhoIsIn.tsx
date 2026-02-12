"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Avatar from "@/components/ui/Avatar";

interface CheckedInEmployee {
  employee_id: string;
  name: string;
  check_in_time: string;
}

export default function WhoIsIn() {
  const [employees, setEmployees] = useState<CheckedInEmployee[]>([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    fetchCheckedIn();
  }, []);

  async function fetchCheckedIn() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data } = await supabase
      .from("attendance")
      .select("employee_id, check_in_time, employees(name)")
      .gte("check_in_time", today.toISOString())
      .is("check_out_time", null)
      .order("check_in_time", { ascending: false });

    if (data) {
      // Deduplicate by employee_id — keep latest check-in
      const seen = new Set<string>();
      const unique: CheckedInEmployee[] = [];
      for (const r of data as Array<Record<string, unknown>>) {
        const empId = r.employee_id as string;
        if (!seen.has(empId)) {
          seen.add(empId);
          unique.push({
            employee_id: empId,
            name: (r.employees as { name: string })?.name || "Unknown",
            check_in_time: r.check_in_time as string,
          });
        }
      }
      setEmployees(unique);
    }
  }

  const visible = expanded ? employees : employees.slice(0, 5);

  return (
    <Card glass className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-black">Who&apos;s In</h3>
        <span className="text-xs font-bold text-[#2BB965] bg-[#E8F8EE] px-2 py-1 rounded-full">
          {employees.length}
        </span>
      </div>

      {employees.length === 0 ? (
        <p className="text-sm text-[#999] text-center py-4">No one checked in yet</p>
      ) : (
        <div className="space-y-3">
          {visible.map((emp) => (
            <div key={emp.employee_id} className="flex items-center gap-3">
              <Avatar name={emp.name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-black truncate">{emp.name}</p>
                <p className="text-xs text-[#999]">
                  {new Date(emp.check_in_time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          ))}
          {employees.length > 5 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-[#2BB965] hover:text-[#1E8F4E] font-medium"
            >
              {expanded ? "Show less" : `+${employees.length - 5} more`}
            </button>
          )}
        </div>
      )}
    </Card>
  );
}
