"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import DatePicker from "@/components/ui/DatePicker";
import Textarea from "@/components/ui/Textarea";
import EmptyState from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { calculateLeaveDays } from "@/lib/leave-utils";
import type { LeaveType, Holiday, LeaveBalance } from "@/lib/types";

export default function LeaveApplyForm() {
  const { profile } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [tableExists, setTableExists] = useState(true);
  const [loading, setLoading] = useState(true);

  const [leaveTypeId, setLeaveTypeId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [halfDayPeriod, setHalfDayPeriod] = useState<"first_half" | "second_half">("first_half");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, [profile]);

  async function loadData() {
    if (!profile) return;

    // Get employee
    const { data: emp } = await supabase
      .from("employees")
      .select("id")
      .eq("email", profile.email)
      .limit(1);

    if (emp && emp.length > 0) {
      setEmployeeId(emp[0].id);

      // Fetch balances
      const year = new Date().getFullYear();
      const { data: bal, error: balError } = await supabase
        .from("leave_balances")
        .select("*, leave_types(*)")
        .eq("employee_id", emp[0].id)
        .eq("year", year);
      if (balError) {
        setTableExists(false);
        setLoading(false);
        return;
      }
      if (bal) setBalances(bal as LeaveBalance[]);
    }

    // Fetch leave types
    const { data: types, error: typesError } = await supabase.from("leave_types").select("*").order("name");
    if (typesError) {
      setTableExists(false);
      setLoading(false);
      return;
    }
    if (types) setLeaveTypes(types as LeaveType[]);

    // Fetch holidays
    const year = new Date().getFullYear();
    const { data: hols } = await supabase.from("holidays").select("*").eq("year", year);
    if (hols) setHolidays(hols as Holiday[]);

    setLoading(false);
  }

  const daysCount = startDate && endDate
    ? calculateLeaveDays(startDate, endDate, holidays, isHalfDay)
    : 0;

  const selectedBalance = balances.find((b) => b.leave_type_id === leaveTypeId);
  const available = selectedBalance ? selectedBalance.total_days - selectedBalance.used_days : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!employeeId || !leaveTypeId || !startDate || !endDate) return;

    if (daysCount <= 0) {
      showToast("Invalid date range", "error");
      return;
    }

    setSubmitting(true);

    const { error } = await supabase.from("leave_requests").insert({
      employee_id: employeeId,
      leave_type_id: leaveTypeId,
      start_date: startDate,
      end_date: isHalfDay ? startDate : endDate,
      days_count: daysCount,
      is_half_day: isHalfDay,
      half_day_period: isHalfDay ? halfDayPeriod : null,
      reason,
      status: "pending",
    });

    if (error) {
      showToast("Failed to apply: " + error.message, "error");
    } else {
      showToast("Leave request submitted!", "success");
      router.push("/leaves");
    }
    setSubmitting(false);
  }

  if (loading) {
    return (
      <Card glass className="max-w-xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-[#F3F4F6] rounded w-1/3" />
          <div className="h-10 bg-[#F3F4F6] rounded" />
          <div className="h-10 bg-[#F3F4F6] rounded" />
          <div className="h-20 bg-[#F3F4F6] rounded" />
        </div>
      </Card>
    );
  }

  if (!tableExists) {
    return (
      <Card glass className="max-w-xl mx-auto p-6">
        <EmptyState
          message="Leave system not configured"
          description="Leave types need to be set up by an administrator before you can apply for leave."
        />
        <div className="text-center mt-4">
          <Button variant="secondary" onClick={() => router.back()}>Go Back</Button>
        </div>
      </Card>
    );
  }

  return (
    <Card glass className="max-w-xl mx-auto p-6">
      <h2 className="text-lg font-semibold text-black mb-6">Apply for Leave</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Select
          id="leave-type"
          label="Leave Type"
          value={leaveTypeId}
          onChange={(e) => setLeaveTypeId(e.target.value)}
          required
        >
          <option value="">Select leave type</option>
          {leaveTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.code})
            </option>
          ))}
        </Select>

        {available !== null && (
          <p className="text-sm text-[#2BB965] font-medium">
            Available: {available} days
          </p>
        )}

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-[#666]">
            <input
              type="checkbox"
              checked={isHalfDay}
              onChange={(e) => setIsHalfDay(e.target.checked)}
              className="rounded border-[#E5E7EB] text-[#2BB965] focus:ring-[#2BB965]"
            />
            Half Day
          </label>
          {isHalfDay && (
            <div className="flex gap-3">
              <label className="flex items-center gap-1 text-sm text-[#666]">
                <input
                  type="radio"
                  name="half"
                  checked={halfDayPeriod === "first_half"}
                  onChange={() => setHalfDayPeriod("first_half")}
                  className="text-[#2BB965] focus:ring-[#2BB965]"
                />
                First Half
              </label>
              <label className="flex items-center gap-1 text-sm text-[#666]">
                <input
                  type="radio"
                  name="half"
                  checked={halfDayPeriod === "second_half"}
                  onChange={() => setHalfDayPeriod("second_half")}
                  className="text-[#2BB965] focus:ring-[#2BB965]"
                />
                Second Half
              </label>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <DatePicker
            id="start-date"
            label="Start Date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              if (isHalfDay) setEndDate(e.target.value);
            }}
            required
          />
          {!isHalfDay && (
            <DatePicker
              id="end-date"
              label="End Date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              required
            />
          )}
        </div>

        {daysCount > 0 && (
          <p className="text-sm font-medium text-black">
            Duration: {daysCount} working day{daysCount !== 1 ? "s" : ""}
          </p>
        )}

        <Textarea
          id="reason"
          label="Reason"
          placeholder="Provide a reason for your leave..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        />

        <div className="flex gap-3">
          <Button type="submit" disabled={submitting} className="flex-1">
            {submitting ? "Submitting..." : "Submit Request"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
