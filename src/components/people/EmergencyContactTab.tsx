"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Input from "@/components/ui/Input";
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

export default function EmergencyContactTab({ details, employeeId, canEdit, onSaved }: Props) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    emergency_contact_name: details?.emergency_contact_name || "",
    emergency_contact_relation: details?.emergency_contact_relation || "",
    emergency_contact_phone: details?.emergency_contact_phone || "",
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

    showToast("Emergency contact saved!", "success");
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
        <Input id="ec-name" label="Contact Name" value={form.emergency_contact_name} onChange={(e) => set("emergency_contact_name", e.target.value)} disabled={!editing} />
        <Select id="ec-relation" label="Relation" value={form.emergency_contact_relation} onChange={(e) => set("emergency_contact_relation", e.target.value)} disabled={!editing}>
          {["", "Spouse", "Parent", "Sibling", "Friend", "Other"].map((o) => (
            <option key={o} value={o}>{o || "Select..."}</option>
          ))}
        </Select>
        <Input id="ec-phone" label="Phone Number" value={form.emergency_contact_phone} onChange={(e) => set("emergency_contact_phone", e.target.value)} disabled={!editing} />
      </div>
    </div>
  );
}
