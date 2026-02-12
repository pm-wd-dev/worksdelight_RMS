"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import BreakTracker from "./BreakTracker";
import { useToast } from "@/components/ui/Toast";

export default function ManualCheckIn() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [currentRecord, setCurrentRecord] = useState<{ id: string; check_in_time: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [elapsed, setElapsed] = useState("");
  const [hasBreaksTable, setHasBreaksTable] = useState(false);

  useEffect(() => {
    findEmployee();
    // Check if breaks table exists
    supabase.from("breaks").select("id").limit(1).then(({ error }) => {
      setHasBreaksTable(!error);
    });
  }, [profile]);

  useEffect(() => {
    if (!currentRecord) return;
    const interval = setInterval(() => {
      const diff = Date.now() - new Date(currentRecord.check_in_time).getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setElapsed(`${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [currentRecord]);

  async function findEmployee() {
    if (!profile) return;
    const { data: emp } = await supabase
      .from("employees")
      .select("id")
      .eq("email", profile.email)
      .limit(1);

    if (emp && emp.length > 0) {
      setEmployeeId(emp[0].id);
      await checkExistingRecord(emp[0].id);
    }
    setLoading(false);
  }

  async function checkExistingRecord(empId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data } = await supabase
      .from("attendance")
      .select("id, check_in_time, check_out_time")
      .eq("employee_id", empId)
      .gte("check_in_time", today.toISOString())
      .is("check_out_time", null)
      .order("check_in_time", { ascending: false })
      .limit(1);

    if (data && data.length > 0) {
      setCurrentRecord({ id: data[0].id, check_in_time: data[0].check_in_time });
    }
  }

  async function handleSignIn() {
    if (!employeeId) return;
    setLoading(true);
    const now = new Date();

    const { data, error } = await supabase
      .from("attendance")
      .insert({
        employee_id: employeeId,
        check_in_time: now.toISOString(),
      })
      .select()
      .single();

    if (error) {
      showToast("Failed to sign in: " + error.message, "error");
    } else if (data) {
      setCurrentRecord({ id: data.id, check_in_time: data.check_in_time });
      showToast("Signed in successfully!", "success");
    }
    setLoading(false);
  }

  async function handleSignOut() {
    if (!currentRecord) return;
    setLoading(true);
    const now = new Date();
    const hours = (now.getTime() - new Date(currentRecord.check_in_time).getTime()) / 3600000;

    const { error } = await supabase
      .from("attendance")
      .update({
        check_out_time: now.toISOString(),
        total_hours: Math.round(hours * 100) / 100,
      })
      .eq("id", currentRecord.id);

    if (error) {
      showToast("Failed to sign out: " + error.message, "error");
    } else {
      showToast(`Signed out! Total: ${hours.toFixed(1)} hours`, "success");
      setCurrentRecord(null);
      setElapsed("");
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <p className="text-sm text-[#666]">Loading...</p>
      </div>
    );
  }

  if (!employeeId) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <Card glass className="p-8">
          <p className="text-sm text-[#666]">No employee record found for your account. Contact admin to register your face with your login email.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <Card glass className="p-6 text-center">
        <h3 className="text-lg font-semibold text-black mb-2">Manual Check-In</h3>

        {currentRecord ? (
          <>
            <Badge variant="success" className="mb-4">Checked In</Badge>
            <p className="text-3xl font-bold text-[#2BB965] font-mono mb-2">{elapsed}</p>
            <p className="text-xs text-[#666] mb-4">
              Since {new Date(currentRecord.check_in_time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </p>
            <Button variant="danger" onClick={handleSignOut} disabled={loading} className="w-full">
              Sign Out
            </Button>
          </>
        ) : (
          <>
            <p className="text-sm text-[#666] mb-4">Click to record your attendance manually</p>
            <Button onClick={handleSignIn} disabled={loading} className="w-full">
              Sign In
            </Button>
          </>
        )}
      </Card>

      {currentRecord && hasBreaksTable && <BreakTracker attendanceId={currentRecord.id} />}
    </div>
  );
}
