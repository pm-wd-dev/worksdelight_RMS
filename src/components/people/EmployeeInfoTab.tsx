"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { Employee, EmployeeDetails, Department } from "@/lib/types";

interface Props {
  employee: Employee;
  details: EmployeeDetails | null;
  departments: Department[];
  canEdit: boolean;
  onSaved: () => void;
}

export default function EmployeeInfoTab({ employee, details, departments, canEdit, onSaved }: Props) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: employee.name || "",
    email: employee.email || "",
    employee_code: employee.employee_code || "",
    department_id: employee.department_id || "",
    title: details?.title || "",
    gender: details?.gender || "",
    mobile: details?.mobile || "",
    designation: details?.designation || "",
    reporting_manager_id: details?.reporting_manager_id || "",
  });
  const [saving, setSaving] = useState(false);

  const set = (key: string, val: string) => setForm((prev) => ({ ...prev, [key]: val }));

  async function handleSave() {
    setSaving(true);

    // Update employee
    await supabase
      .from("employees")
      .update({
        name: form.name,
        email: form.email,
        employee_code: form.employee_code || null,
        department_id: form.department_id || null,
      })
      .eq("id", employee.id);

    // Upsert details
    await supabase.from("employee_details").upsert({
      ...(details?.id ? { id: details.id } : {}),
      employee_id: employee.id,
      title: form.title || null,
      gender: form.gender || null,
      mobile: form.mobile || null,
      designation: form.designation || null,
      reporting_manager_id: form.reporting_manager_id || null,
    }, { onConflict: "employee_id" });

    showToast("Employee info saved!", "success");
    setSaving(false);
    setEditing(false);
    onSaved();
  }

  const fields = [
    { label: "Title", key: "title", type: "select", options: ["", "Mr", "Ms", "Mrs", "Dr"] },
    { label: "Full Name", key: "name" },
    { label: "Email", key: "email", type: "email" },
    { label: "Gender", key: "gender", type: "select", options: ["", "Male", "Female", "Other"] },
    { label: "Mobile", key: "mobile" },
    { label: "Employee Code", key: "employee_code" },
    { label: "Department", key: "department_id", type: "department" },
    { label: "Designation", key: "designation" },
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((f) => {
          const val = form[f.key as keyof typeof form] || "";
          if (f.type === "select") {
            return (
              <Select key={f.key} id={f.key} label={f.label} value={val} onChange={(e) => set(f.key, e.target.value)} disabled={!editing}>
                {f.options?.map((o) => <option key={o} value={o}>{o || "Select..."}</option>)}
              </Select>
            );
          }
          if (f.type === "department") {
            return (
              <Select key={f.key} id={f.key} label={f.label} value={val} onChange={(e) => set(f.key, e.target.value)} disabled={!editing}>
                <option value="">Select Department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            );
          }
          return (
            <Input key={f.key} id={f.key} label={f.label} value={val} onChange={(e) => set(f.key, e.target.value)} disabled={!editing} type={f.type} />
          );
        })}
      </div>
    </div>
  );
}
