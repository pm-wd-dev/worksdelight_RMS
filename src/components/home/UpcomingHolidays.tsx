"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import type { Holiday } from "@/lib/types";

export default function UpcomingHolidays() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [tableExists, setTableExists] = useState(true);

  useEffect(() => {
    fetchHolidays();
  }, []);

  async function fetchHolidays() {
    const today = new Date().toISOString().split("T")[0];
    const { data, error } = await supabase
      .from("holidays")
      .select("*")
      .gte("date", today)
      .order("date", { ascending: true })
      .limit(5);

    if (error) {
      setTableExists(false);
      return;
    }
    if (data) setHolidays(data as Holiday[]);
  }

  if (!tableExists) {
    return (
      <Card glass className="p-5">
        <h3 className="text-sm font-semibold text-black mb-4">Upcoming Holidays</h3>
        <p className="text-sm text-[#999] text-center py-4">No holidays configured yet</p>
      </Card>
    );
  }

  return (
    <Card glass className="p-5">
      <h3 className="text-sm font-semibold text-black mb-4">Upcoming Holidays</h3>

      {holidays.length === 0 ? (
        <p className="text-sm text-[#999] text-center py-4">No upcoming holidays</p>
      ) : (
        <div className="space-y-3">
          {holidays.map((h) => (
            <div key={h.id} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-black">{h.name}</p>
                <p className="text-xs text-[#999]">
                  {new Date(h.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short" })}
                </p>
              </div>
              {h.is_optional ? (
                <Badge variant="warning">Optional</Badge>
              ) : (
                <Badge variant="info">{h.type}</Badge>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
