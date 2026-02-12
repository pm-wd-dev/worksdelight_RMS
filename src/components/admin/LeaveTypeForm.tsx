"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { LeaveType } from "@/lib/types";

interface LeaveTypeFormProps {
  leaveType: LeaveType | null;
  onSaved: () => void;
  onCancel: () => void;
}

export default function LeaveTypeForm({ leaveType, onSaved, onCancel }: LeaveTypeFormProps) {
  const { showToast } = useToast();
  const [name, setName] = useState(leaveType?.name || "");
  const [code, setCode] = useState(leaveType?.code || "");
  const [daysPerYear, setDaysPerYear] = useState(leaveType?.default_days_per_year?.toString() || "0");
  const [isPaid, setIsPaid] = useState(leaveType?.is_paid ?? true);
  const [isCarryForward, setIsCarryForward] = useState(leaveType?.is_carry_forward ?? false);
  const [color, setColor] = useState(leaveType?.color || "#2BB965");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name,
      code: code.toUpperCase(),
      default_days_per_year: parseInt(daysPerYear) || 0,
      is_paid: isPaid,
      is_carry_forward: isCarryForward,
      color,
    };

    if (leaveType) {
      const { error } = await supabase.from("leave_types").update(payload).eq("id", leaveType.id);
      if (error) {
        showToast("Failed: " + error.message, "error");
        setSaving(false);
        return;
      }
    } else {
      const { error } = await supabase.from("leave_types").insert(payload);
      if (error) {
        showToast("Failed: " + error.message, "error");
        setSaving(false);
        return;
      }
    }

    showToast(leaveType ? "Leave type updated!" : "Leave type created!", "success");
    setSaving(false);
    onSaved();
  }

  return (
    <Card glass className="p-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input id="lt-name" label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input id="lt-code" label="Code" value={code} onChange={(e) => setCode(e.target.value)} required placeholder="e.g. CL" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Input id="lt-days" label="Days/Year" type="number" value={daysPerYear} onChange={(e) => setDaysPerYear(e.target.value)} />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#666]">Color</label>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-full h-[46px] rounded-xl border border-[#E5E7EB] cursor-pointer" />
          </div>
          <div className="space-y-3 pt-6">
            <label className="flex items-center gap-2 text-sm text-[#666]">
              <input type="checkbox" checked={isPaid} onChange={(e) => setIsPaid(e.target.checked)} className="rounded" />
              Paid Leave
            </label>
            <label className="flex items-center gap-2 text-sm text-[#666]">
              <input type="checkbox" checked={isCarryForward} onChange={(e) => setIsCarryForward(e.target.checked)} className="rounded" />
              Carry Forward
            </label>
          </div>
        </div>
        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : leaveType ? "Update" : "Create"}</Button>
          <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </Card>
  );
}
