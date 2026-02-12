"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";

export default function SignInWidget() {
  const { profile } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [todayRecord, setTodayRecord] = useState<{ id: string; check_in_time: string; check_out_time: string | null } | null>(null);
  const [elapsed, setElapsed] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchTodayRecord();
  }, [profile]);

  useEffect(() => {
    if (!todayRecord || todayRecord.check_out_time) return;
    const interval = setInterval(() => {
      const diff = Date.now() - new Date(todayRecord.check_in_time).getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setElapsed(`${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [todayRecord]);

  async function fetchTodayRecord() {
    if (!profile) return;
    const { data: emp } = await supabase
      .from("employees")
      .select("id")
      .eq("email", profile.email)
      .limit(1);

    if (!emp || emp.length === 0) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data } = await supabase
      .from("attendance")
      .select("id, check_in_time, check_out_time")
      .eq("employee_id", emp[0].id)
      .gte("check_in_time", today.toISOString())
      .order("check_in_time", { ascending: false })
      .limit(1);

    if (data && data.length > 0) {
      setTodayRecord(data[0]);
    }
  }

  async function handleSignIn() {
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

    const now = new Date();
    const { data } = await supabase
      .from("attendance")
      .insert({
        employee_id: emp[0].id,
        check_in_time: now.toISOString(),
      })
      .select()
      .single();

    if (data) setTodayRecord(data);
    setLoading(false);
  }

  async function handleSignOut() {
    if (!todayRecord) return;
    setLoading(true);
    const now = new Date();
    const hours = (now.getTime() - new Date(todayRecord.check_in_time).getTime()) / 3600000;

    await supabase
      .from("attendance")
      .update({
        check_out_time: now.toISOString(),
        total_hours: Math.round(hours * 100) / 100,
      })
      .eq("id", todayRecord.id);

    setTodayRecord({ ...todayRecord, check_out_time: now.toISOString() });
    setElapsed("");
    setLoading(false);
  }

  const timeStr = currentTime.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const isSignedIn = todayRecord && !todayRecord.check_out_time;
  const isSignedOut = todayRecord && todayRecord.check_out_time;

  return (
    <Card glass className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-black">Today&apos;s Shift</h3>
        {isSignedIn && <Badge variant="success">Active</Badge>}
        {isSignedOut && <Badge variant="neutral">Completed</Badge>}
      </div>

      <div className="text-center mb-4">
        <p className="text-3xl font-bold text-black font-mono">{timeStr}</p>
        <p className="text-xs text-[#999] mt-1">
          {currentTime.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}
        </p>
      </div>

      {isSignedIn && (
        <div className="text-center mb-4">
          <p className="text-xs text-[#666] mb-1">Time Elapsed</p>
          <p className="text-lg font-bold text-[#2BB965] font-mono">{elapsed}</p>
        </div>
      )}

      {!todayRecord && (
        <Button onClick={handleSignIn} disabled={loading} className="w-full">
          {loading ? "Signing In..." : "Sign In"}
        </Button>
      )}
      {isSignedIn && (
        <Button variant="danger" onClick={handleSignOut} disabled={loading} className="w-full">
          {loading ? "Signing Out..." : "Sign Out"}
        </Button>
      )}
      {isSignedOut && (
        <p className="text-center text-sm text-[#666]">
          Worked {((new Date(todayRecord.check_out_time!).getTime() - new Date(todayRecord.check_in_time).getTime()) / 3600000).toFixed(1)}h today
        </p>
      )}
    </Card>
  );
}
