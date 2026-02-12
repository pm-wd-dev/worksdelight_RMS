"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import LeaveApprovalCard from "./LeaveApprovalCard";
import EmptyState from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import type { LeaveRequest } from "@/lib/types";

export default function LeaveApprovalQueue() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPending();
  }, []);

  async function fetchPending() {
    const { data, error } = await supabase
      .from("leave_requests")
      .select("*, leave_types(name, code, color), employees(name, email)")
      .eq("status", "pending")
      .order("created_at", { ascending: true });

    if (!error && data) setRequests(data as LeaveRequest[]);
    setLoading(false);
  }

  async function handleApprove(id: string) {
    const request = requests.find((r) => r.id === id);
    if (!request || !profile) return;

    const { error } = await supabase
      .from("leave_requests")
      .update({
        status: "approved",
        reviewed_by: profile.id,
        reviewed_on: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      showToast("Failed to approve: " + error.message, "error");
      return;
    }

    // Update leave balance
    const year = new Date(request.start_date).getFullYear();
    const { data: balance } = await supabase
      .from("leave_balances")
      .select("id, used_days")
      .eq("employee_id", request.employee_id)
      .eq("leave_type_id", request.leave_type_id)
      .eq("year", year)
      .single();

    if (balance) {
      await supabase
        .from("leave_balances")
        .update({ used_days: balance.used_days + request.days_count })
        .eq("id", balance.id);
    }

    showToast("Leave approved!", "success");
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }

  async function handleReject(id: string) {
    if (!profile) return;

    const { error } = await supabase
      .from("leave_requests")
      .update({
        status: "rejected",
        reviewed_by: profile.id,
        reviewed_on: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      showToast("Failed to reject: " + error.message, "error");
      return;
    }

    showToast("Leave rejected", "info");
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }

  if (loading) return <div className="text-sm text-[#666] py-4">Loading...</div>;

  if (requests.length === 0) {
    return <EmptyState message="No pending requests" description="All leave requests have been reviewed" />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {requests.map((r) => (
        <LeaveApprovalCard
          key={r.id}
          request={r}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      ))}
    </div>
  );
}
