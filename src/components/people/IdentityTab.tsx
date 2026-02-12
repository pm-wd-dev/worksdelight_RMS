"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Input from "@/components/ui/Input";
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

export default function IdentityTab({ details, employeeId, canEdit, onSaved }: Props) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    pan_number: details?.pan_number || "",
    aadhar_number: details?.aadhar_number || "",
    passport_number: details?.passport_number || "",
    passport_expiry: details?.passport_expiry || "",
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

    showToast("Identity details saved!", "success");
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
        <Input id="pan" label="PAN Number" value={form.pan_number} onChange={(e) => set("pan_number", e.target.value)} disabled={!editing} placeholder="ABCDE1234F" />
        <Input id="aadhar" label="Aadhar Number" value={form.aadhar_number} onChange={(e) => set("aadhar_number", e.target.value)} disabled={!editing} placeholder="1234 5678 9012" />
        <Input id="passport" label="Passport Number" value={form.passport_number} onChange={(e) => set("passport_number", e.target.value)} disabled={!editing} />
        <DatePicker id="passport-exp" label="Passport Expiry" value={form.passport_expiry} onChange={(e) => set("passport_expiry", e.target.value)} disabled={!editing} />
      </div>
    </div>
  );
}
