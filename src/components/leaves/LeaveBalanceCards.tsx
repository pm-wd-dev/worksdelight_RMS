"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import EmptyState from "@/components/ui/EmptyState";
import type { LeaveBalance } from "@/lib/types";

export default function LeaveBalanceCards() {
  const { profile } = useAuth();
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableExists, setTableExists] = useState(true);

  useEffect(() => {
    fetchBalances();
  }, [profile]);

  async function fetchBalances() {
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

    const year = new Date().getFullYear();
    const { data, error } = await supabase
      .from("leave_balances")
      .select("*, leave_types(*)")
      .eq("employee_id", emp[0].id)
      .eq("year", year);

    if (error) {
      setTableExists(false);
      setLoading(false);
      return;
    }

    if (data) setBalances(data as LeaveBalance[]);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white border border-[#E5E7EB] rounded-2xl p-4 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-[#F3F4F6] mx-auto mb-2" />
            <div className="h-6 bg-[#F3F4F6] rounded w-10 mx-auto mb-1" />
            <div className="h-3 bg-[#F3F4F6] rounded w-16 mx-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (!tableExists || balances.length === 0) {
    return (
      <EmptyState
        message="No leave balances"
        description="Leave balances will appear here once configured by your administrator."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {balances.map((b) => {
        const available = b.total_days - b.used_days;
        const color = b.leave_types?.color || "#2BB965";
        return (
          <div
            key={b.id}
            className="bg-white border border-[#E5E7EB] rounded-2xl p-4 text-center"
          >
            <div
              className="w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: color }}
            >
              {b.leave_types?.code || "?"}
            </div>
            <p className="text-lg font-bold text-black">{available}</p>
            <p className="text-[10px] text-[#999]">
              {b.used_days} used / {b.total_days} total
            </p>
            <p className="text-xs font-medium text-[#666] mt-1">{b.leave_types?.name || "Leave"}</p>
          </div>
        );
      })}
    </div>
  );
}
