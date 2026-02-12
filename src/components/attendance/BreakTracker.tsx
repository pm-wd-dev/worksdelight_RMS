"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Select from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import type { Break } from "@/lib/types";

interface BreakTrackerProps {
  attendanceId: string;
}

export default function BreakTracker({ attendanceId }: BreakTrackerProps) {
  const { showToast } = useToast();
  const [breaks, setBreaks] = useState<Break[]>([]);
  const [activeBreak, setActiveBreak] = useState<Break | null>(null);
  const [breakType, setBreakType] = useState<string>("general");
  const [breakElapsed, setBreakElapsed] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBreaks();
  }, [attendanceId]);

  useEffect(() => {
    if (!activeBreak) return;
    const interval = setInterval(() => {
      const diff = Date.now() - new Date(activeBreak.break_start).getTime();
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setBreakElapsed(`${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [activeBreak]);

  async function fetchBreaks() {
    const { data } = await supabase
      .from("breaks")
      .select("*")
      .eq("attendance_id", attendanceId)
      .order("break_start", { ascending: true });

    if (data) {
      const breakData = data as Break[];
      setBreaks(breakData);
      const active = breakData.find((b) => !b.break_end);
      setActiveBreak(active || null);
    }
  }

  async function handleStartBreak() {
    setLoading(true);
    const { data, error } = await supabase
      .from("breaks")
      .insert({
        attendance_id: attendanceId,
        break_start: new Date().toISOString(),
        break_type: breakType,
      })
      .select()
      .single();

    if (error) {
      showToast("Failed to start break: " + error.message, "error");
    } else if (data) {
      setActiveBreak(data as Break);
      showToast("Break started!", "info");
      fetchBreaks();
    }
    setLoading(false);
  }

  async function handleEndBreak() {
    if (!activeBreak) return;
    setLoading(true);
    const now = new Date();
    const duration = (now.getTime() - new Date(activeBreak.break_start).getTime()) / 60000;

    const { error } = await supabase
      .from("breaks")
      .update({
        break_end: now.toISOString(),
        duration_minutes: Math.round(duration * 10) / 10,
      })
      .eq("id", activeBreak.id);

    if (error) {
      showToast("Failed to end break: " + error.message, "error");
    } else {
      setActiveBreak(null);
      setBreakElapsed("");
      showToast(`Break ended (${Math.round(duration)} min)`, "success");
      fetchBreaks();
    }
    setLoading(false);
  }

  const completedBreaks = breaks.filter((b) => b.break_end);
  const totalBreakMins = completedBreaks.reduce((sum, b) => sum + (b.duration_minutes || 0), 0);

  return (
    <Card glass className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-black">Breaks</h3>
        {totalBreakMins > 0 && (
          <span className="text-xs text-[#666]">Total: {Math.round(totalBreakMins)} min</span>
        )}
      </div>

      {activeBreak ? (
        <div className="text-center mb-4">
          <Badge variant="warning" className="mb-2">On Break</Badge>
          <p className="text-2xl font-bold text-amber-500 font-mono">{breakElapsed}</p>
          <p className="text-xs text-[#666] mt-1 capitalize">{activeBreak.break_type} break</p>
          <Button variant="primary" onClick={handleEndBreak} disabled={loading} className="w-full mt-3">
            End Break
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <Select
            id="break-type"
            value={breakType}
            onChange={(e) => setBreakType(e.target.value)}
          >
            <option value="general">General</option>
            <option value="lunch">Lunch</option>
            <option value="tea">Tea</option>
          </Select>
          <Button variant="secondary" onClick={handleStartBreak} disabled={loading} className="w-full">
            Start Break
          </Button>
        </div>
      )}

      {completedBreaks.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-xs font-medium text-[#666]">Today&apos;s Breaks</p>
          {completedBreaks.map((b) => (
            <div key={b.id} className="flex items-center justify-between text-xs">
              <span className="text-[#666] capitalize">{b.break_type}</span>
              <span className="text-black font-medium">
                {new Date(b.break_start).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                {" - "}
                {b.break_end && new Date(b.break_end).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
              </span>
              <span className="text-[#999]">{Math.round(b.duration_minutes || 0)}m</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
