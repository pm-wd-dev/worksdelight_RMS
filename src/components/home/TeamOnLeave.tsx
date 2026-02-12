"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";

interface LeaveEntry {
  id: string;
  employee_name: string;
  leave_code: string;
  leave_color: string;
  days_count: number;
}

export default function TeamOnLeave() {
  const [entries, setEntries] = useState<LeaveEntry[]>([]);
  const [tableExists, setTableExists] = useState(true);

  useEffect(() => {
    fetchTeamOnLeave();
  }, []);

  async function fetchTeamOnLeave() {
    const today = new Date().toISOString().split("T")[0];

    const { data, error } = await supabase
      .from("leave_requests")
      .select("id, days_count, employees(name), leave_types(code, color)")
      .eq("status", "approved")
      .lte("start_date", today)
      .gte("end_date", today);

    if (error) {
      setTableExists(false);
      return;
    }

    if (data) {
      setEntries(
        data.map((r: Record<string, unknown>) => ({
          id: r.id as string,
          employee_name: (r.employees as { name: string })?.name || "Unknown",
          leave_code: (r.leave_types as { code: string })?.code || "?",
          leave_color: (r.leave_types as { color: string })?.color || "#666",
          days_count: r.days_count as number,
        }))
      );
    }
  }

  if (!tableExists) {
    return (
      <Card glass className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-black">Team on Leave</h3>
          <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">0</span>
        </div>
        <p className="text-sm text-[#999] text-center py-4">No one on leave today</p>
      </Card>
    );
  }

  return (
    <Card glass className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-black">Team on Leave</h3>
        <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
          {entries.length}
        </span>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-[#999] text-center py-4">No one on leave today</p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-center gap-3">
              <Avatar name={entry.employee_name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-black truncate">{entry.employee_name}</p>
                <p className="text-xs text-[#999]">{entry.days_count} day(s)</p>
              </div>
              <Badge variant="warning">{entry.leave_code}</Badge>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
