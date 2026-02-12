"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import type { EmployeeEducation } from "@/lib/types";

interface Props {
  employeeId: string;
  canEdit: boolean;
}

export default function EducationTab({ employeeId, canEdit }: Props) {
  const { showToast } = useToast();
  const [records, setRecords] = useState<EmployeeEducation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ degree: "", institution: "", year_of_passing: "", percentage: "", specialization: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchRecords();
  }, [employeeId]);

  async function fetchRecords() {
    const { data } = await supabase
      .from("employee_education")
      .select("*")
      .eq("employee_id", employeeId)
      .order("year_of_passing", { ascending: false });
    if (data) setRecords(data as EmployeeEducation[]);
    setLoading(false);
  }

  const set = (key: string, val: string) => setForm((prev) => ({ ...prev, [key]: val }));

  function startEdit(record: EmployeeEducation) {
    setEditingId(record.id);
    setForm({
      degree: record.degree,
      institution: record.institution,
      year_of_passing: record.year_of_passing?.toString() || "",
      percentage: record.percentage || "",
      specialization: record.specialization || "",
    });
    setShowForm(true);
  }

  function startAdd() {
    setEditingId(null);
    setForm({ degree: "", institution: "", year_of_passing: "", percentage: "", specialization: "" });
    setShowForm(true);
  }

  async function handleSave() {
    setSaving(true);
    const payload = {
      employee_id: employeeId,
      degree: form.degree,
      institution: form.institution,
      year_of_passing: form.year_of_passing ? parseInt(form.year_of_passing) : null,
      percentage: form.percentage || null,
      specialization: form.specialization || null,
    };

    if (editingId) {
      await supabase.from("employee_education").update(payload).eq("id", editingId);
    } else {
      await supabase.from("employee_education").insert(payload);
    }

    showToast("Education saved!", "success");
    setSaving(false);
    setShowForm(false);
    fetchRecords();
  }

  async function handleDelete(id: string) {
    await supabase.from("employee_education").delete().eq("id", id);
    showToast("Record deleted", "info");
    fetchRecords();
  }

  if (loading) return <div className="text-sm text-[#666] py-4">Loading...</div>;

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="flex justify-end">
          <Button size="sm" onClick={startAdd}>Add Education</Button>
        </div>
      )}

      {showForm && (
        <Card glass className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input id="degree" label="Degree" value={form.degree} onChange={(e) => set("degree", e.target.value)} required />
            <Input id="institution" label="Institution" value={form.institution} onChange={(e) => set("institution", e.target.value)} required />
            <Input id="yop" label="Year of Passing" type="number" value={form.year_of_passing} onChange={(e) => set("year_of_passing", e.target.value)} />
            <Input id="pct" label="Percentage/CGPA" value={form.percentage} onChange={(e) => set("percentage", e.target.value)} />
            <Input id="spec" label="Specialization" value={form.specialization} onChange={(e) => set("specialization", e.target.value)} />
          </div>
          <div className="flex gap-2 mt-4">
            <Button size="sm" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
            <Button size="sm" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      {records.length === 0 ? (
        <EmptyState message="No education records" description="Add education details for this employee" />
      ) : (
        <div className="space-y-3">
          {records.map((r) => (
            <div key={r.id} className="border border-[#E5E7EB] rounded-xl p-4 flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-black">{r.degree}</p>
                <p className="text-xs text-[#666]">{r.institution}</p>
                <div className="flex gap-3 mt-1 text-xs text-[#999]">
                  {r.year_of_passing && <span>{r.year_of_passing}</span>}
                  {r.percentage && <span>{r.percentage}</span>}
                  {r.specialization && <span>{r.specialization}</span>}
                </div>
              </div>
              {canEdit && (
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => startEdit(r)}>Edit</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(r.id)}>Delete</Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
