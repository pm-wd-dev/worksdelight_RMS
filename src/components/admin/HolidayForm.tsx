"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import DatePicker from "@/components/ui/DatePicker";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { Holiday } from "@/lib/types";

interface HolidayFormProps {
  holiday: Holiday | null;
  onSaved: () => void;
  onCancel: () => void;
}

export default function HolidayForm({ holiday, onSaved, onCancel }: HolidayFormProps) {
  const { showToast } = useToast();
  const [name, setName] = useState(holiday?.name || "");
  const [date, setDate] = useState(holiday?.date || "");
  const [type, setType] = useState<"public" | "restricted" | "company">(holiday?.type || "public");
  const [isOptional, setIsOptional] = useState(holiday?.is_optional ?? false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const year = new Date(date).getFullYear();
    const payload = { name, date, type, is_optional: isOptional, year };

    if (holiday) {
      const { error } = await supabase.from("holidays").update(payload).eq("id", holiday.id);
      if (error) { showToast("Failed: " + error.message, "error"); setSaving(false); return; }
    } else {
      const { error } = await supabase.from("holidays").insert(payload);
      if (error) { showToast("Failed: " + error.message, "error"); setSaving(false); return; }
    }

    showToast(holiday ? "Holiday updated!" : "Holiday added!", "success");
    setSaving(false);
    onSaved();
  }

  return (
    <Card glass className="p-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input id="h-name" label="Holiday Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <DatePicker id="h-date" label="Date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Select id="h-type" label="Type" value={type} onChange={(e) => setType(e.target.value as "public" | "restricted" | "company")}>
            <option value="public">Public</option>
            <option value="restricted">Restricted</option>
            <option value="company">Company</option>
          </Select>
          <div className="pt-7">
            <label className="flex items-center gap-2 text-sm text-[#666]">
              <input type="checkbox" checked={isOptional} onChange={(e) => setIsOptional(e.target.checked)} className="rounded" />
              Optional Holiday
            </label>
          </div>
        </div>
        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : holiday ? "Update" : "Add"}</Button>
          <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </Card>
  );
}
