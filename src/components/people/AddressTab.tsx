"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { EmployeeDetails } from "@/lib/types";

interface Props {
  details: EmployeeDetails | null;
  employeeId: string;
  canEdit: boolean;
  onSaved: () => void;
}

export default function AddressTab({ details, employeeId, canEdit, onSaved }: Props) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    current_address_line1: details?.current_address_line1 || "",
    current_address_line2: details?.current_address_line2 || "",
    current_address_city: details?.current_address_city || "",
    current_address_state: details?.current_address_state || "",
    current_address_pincode: details?.current_address_pincode || "",
    current_address_country: details?.current_address_country || "India",
    permanent_address_line1: details?.permanent_address_line1 || "",
    permanent_address_line2: details?.permanent_address_line2 || "",
    permanent_address_city: details?.permanent_address_city || "",
    permanent_address_state: details?.permanent_address_state || "",
    permanent_address_pincode: details?.permanent_address_pincode || "",
    permanent_address_country: details?.permanent_address_country || "India",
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

    showToast("Address saved!", "success");
    setSaving(false);
    setEditing(false);
    onSaved();
  }

  function copyCurrentToPermanent() {
    setForm((prev) => ({
      ...prev,
      permanent_address_line1: prev.current_address_line1,
      permanent_address_line2: prev.current_address_line2,
      permanent_address_city: prev.current_address_city,
      permanent_address_state: prev.current_address_state,
      permanent_address_pincode: prev.current_address_pincode,
      permanent_address_country: prev.current_address_country,
    }));
  }

  const addressFields = (prefix: "current" | "permanent") => [
    { key: `${prefix}_address_line1`, label: "Address Line 1" },
    { key: `${prefix}_address_line2`, label: "Address Line 2" },
    { key: `${prefix}_address_city`, label: "City" },
    { key: `${prefix}_address_state`, label: "State" },
    { key: `${prefix}_address_pincode`, label: "Pincode" },
    { key: `${prefix}_address_country`, label: "Country" },
  ];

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

      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-semibold text-black mb-3">Current Address</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addressFields("current").map((f) => (
              <Input
                key={f.key}
                id={f.key}
                label={f.label}
                value={form[f.key as keyof typeof form] || ""}
                onChange={(e) => set(f.key, e.target.value)}
                disabled={!editing}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-black">Permanent Address</h4>
            {editing && (
              <Button variant="ghost" size="sm" onClick={copyCurrentToPermanent}>
                Same as Current
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addressFields("permanent").map((f) => (
              <Input
                key={f.key}
                id={f.key}
                label={f.label}
                value={form[f.key as keyof typeof form] || ""}
                onChange={(e) => set(f.key, e.target.value)}
                disabled={!editing}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
