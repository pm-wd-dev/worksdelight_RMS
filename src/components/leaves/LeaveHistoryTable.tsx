"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { formatDate, getStatusColor } from "@/lib/leave-utils";
import type { LeaveRequest } from "@/lib/types";

export default function LeaveHistoryTable() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableExists, setTableExists] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, [profile]);

  async function fetchRequests() {
    if (!profile) return;

    const { data: emp } = await supabase
      .from("employees")
      .select("id")
      .eq("email", profile.email)
      .limit(1);

    if (!emp || emp.length === 0) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("leave_requests")
      .select("*, leave_types(name, code, color)")
      .eq("employee_id", emp[0].id)
      .order("created_at", { ascending: false });

    if (error) {
      setTableExists(false);
      setLoading(false);
      return;
    }

    if (data) setRequests(data as LeaveRequest[]);
    setLoading(false);
  }

  async function handleCancel(id: string) {
    const { error } = await supabase
      .from("leave_requests")
      .update({ status: "cancelled" })
      .eq("id", id);

    if (error) {
      showToast("Failed to cancel: " + error.message, "error");
    } else {
      showToast("Leave request cancelled", "success");
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: "cancelled" } : r)));
    }
  }

  if (loading) {
    return (
      <Card glass className="p-8">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-[#F3F4F6] rounded w-1/3" />
          <div className="h-10 bg-[#F3F4F6] rounded" />
          <div className="h-10 bg-[#F3F4F6] rounded" />
        </div>
      </Card>
    );
  }

  if (!tableExists) {
    return <EmptyState message="No leave requests" description="Leave requests will be available once leave types are configured." />;
  }

  if (requests.length === 0) {
    return <EmptyState message="No leave requests" description="You haven't applied for any leaves yet" />;
  }

  return (
    <Card glass className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F9F9F9]">
              <th className="text-left px-4 py-3 font-medium text-[#666]">Type</th>
              <th className="text-left px-4 py-3 font-medium text-[#666]">From</th>
              <th className="text-left px-4 py-3 font-medium text-[#666]">To</th>
              <th className="text-left px-4 py-3 font-medium text-[#666]">Days</th>
              <th className="text-left px-4 py-3 font-medium text-[#666]">Status</th>
              <th className="text-left px-4 py-3 font-medium text-[#666]">Applied</th>
              <th className="text-left px-4 py-3 font-medium text-[#666]">Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id} className="border-b border-[#E5E7EB] last:border-0">
                <td className="px-4 py-3">
                  <Badge variant="info">{r.leave_types?.code || "?"}</Badge>
                </td>
                <td className="px-4 py-3 text-black">{formatDate(r.start_date)}</td>
                <td className="px-4 py-3 text-black">{formatDate(r.end_date)}</td>
                <td className="px-4 py-3 text-black font-medium">{r.days_count}</td>
                <td className="px-4 py-3">
                  <Badge variant={getStatusColor(r.status) as "success" | "warning" | "danger" | "neutral"}>
                    {r.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-[#666]">{formatDate(r.created_at)}</td>
                <td className="px-4 py-3">
                  {r.status === "pending" && (
                    <Button variant="ghost" size="sm" onClick={() => handleCancel(r.id)}>
                      Cancel
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
