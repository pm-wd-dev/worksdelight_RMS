"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import DatePicker from "@/components/ui/DatePicker";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { EmployeeDetails } from "@/lib/types";

interface Props {
  details: EmployeeDetails | null;
  employeeId: string;
  canEdit: boolean;
  onSaved: () => void;
}

export default function JoiningDetailsTab({ details, employeeId, canEdit, onSaved }: Props) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    date_of_joining: details?.date_of_joining || "",
    probation_end_date: details?.probation_end_date || "",
    confirmation_date: details?.confirmation_date || "",
    employee_type: details?.employee_type || "",
  });
  const [saving, setSaving] = useState(false);

  const set = (key: string, val: string) => setForm((prev) => ({ ...prev, [key]: val }));

  async function handleSave() {
    setSaving(true);
    await supabase.from("employee_details").upsert({
      ...(details?.id ? { id: details.id } : {}),
      employee_id: employeeId,
      ...form,
    }, { onConflict: "employee_id" });

    showToast("Joining details saved!", "success");
    setSaving(false);
    setEditing(false);
    onSaved();
  }

  return (
    <div>
      {canEdit && (
        <div className="flex justify-end mb-4">
          {editing ? (
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
              <Button size="sm" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>Edit</Button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DatePicker id="doj" label="Date of Joining" value={form.date_of_joining} onChange={(e) => set("date_of_joining", e.target.value)} disabled={!editing} />
        <DatePicker id="probation" label="Probation End Date" value={form.probation_end_date} onChange={(e) => set("probation_end_date", e.target.value)} disabled={!editing} />
        <DatePicker id="confirm" label="Confirmation Date" value={form.confirmation_date} onChange={(e) => set("confirmation_date", e.target.value)} disabled={!editing} />
        <Select id="emp-type" label="Employee Type" value={form.employee_type} onChange={(e) => set("employee_type", e.target.value)} disabled={!editing}>
          {["", "Full-Time", "Part-Time", "Contract", "Intern", "Consultant"].map((o) => (
            <option key={o} value={o}>{o || "Select..."}</option>
          ))}
        </Select>
      </div>
    </div>
  );
}
