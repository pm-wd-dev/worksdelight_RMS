"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import LeaveBalanceCards from "@/components/leaves/LeaveBalanceCards";
import LeaveHistoryTable from "@/components/leaves/LeaveHistoryTable";
import LeaveApprovalQueue from "@/components/leaves/LeaveApprovalQueue";

export default function LeavesPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-black">Leave Management</h2>
          <p className="text-sm text-[#666]">Track your leaves and balances</p>
        </div>
        <div className="flex gap-3">
          <Link href="/leaves/calendar">
            <Button variant="secondary" size="sm">Calendar View</Button>
          </Link>
          <Link href="/leaves/apply">
            <Button size="sm">Apply for Leave</Button>
          </Link>
        </div>
      </div>

      {/* Balances */}
      <section>
        <h3 className="text-sm font-semibold text-black mb-3">Leave Balances</h3>
        <LeaveBalanceCards />
      </section>

      {/* History */}
      <section>
        <h3 className="text-sm font-semibold text-black mb-3">My Leave History</h3>
        <LeaveHistoryTable />
      </section>

      {/* Admin Approvals */}
      {isAdmin && (
        <section>
          <h3 className="text-sm font-semibold text-black mb-3">Pending Approvals</h3>
          <LeaveApprovalQueue />
        </section>
      )}
    </div>
  );
}
