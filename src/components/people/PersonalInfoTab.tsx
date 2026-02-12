"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import DatePicker from "@/components/ui/DatePicker";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { EmployeeDetails } from "@/lib/types";

interface Props {
  details: EmployeeDetails | null;
  employeeId: string;
  canEdit: boolean;
  onSaved: () => void;
}

export default function PersonalInfoTab({ details, employeeId, canEdit, onSaved }: Props) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    date_of_birth: details?.date_of_birth || "",
    blood_group: details?.blood_group || "",
    father_name: details?.father_name || "",
    mother_name: details?.mother_name || "",
    marital_status: details?.marital_status || "",
    spouse_name: details?.spouse_name || "",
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

    showToast("Personal info saved!", "success");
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
        <DatePicker id="dob" label="Date of Birth" value={form.date_of_birth} onChange={(e) => set("date_of_birth", e.target.value)} disabled={!editing} />
        <Select id="blood" label="Blood Group" value={form.blood_group} onChange={(e) => set("blood_group", e.target.value)} disabled={!editing}>
          {["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((o) => (
            <option key={o} value={o}>{o || "Select..."}</option>
          ))}
        </Select>
        <Input id="father" label="Father's Name" value={form.father_name} onChange={(e) => set("father_name", e.target.value)} disabled={!editing} />
        <Input id="mother" label="Mother's Name" value={form.mother_name} onChange={(e) => set("mother_name", e.target.value)} disabled={!editing} />
        <Select id="marital" label="Marital Status" value={form.marital_status} onChange={(e) => set("marital_status", e.target.value)} disabled={!editing}>
          {["", "Single", "Married", "Divorced", "Widowed"].map((o) => (
            <option key={o} value={o}>{o || "Select..."}</option>
          ))}
        </Select>
        <Input id="spouse" label="Spouse Name" value={form.spouse_name} onChange={(e) => set("spouse_name", e.target.value)} disabled={!editing} />
      </div>
    </div>
  );
}
