"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { Department } from "@/lib/types";

interface DepartmentFormProps {
  department: Department | null;
  onSaved: () => void;
  onCancel: () => void;
}

export default function DepartmentForm({ department, onSaved, onCancel }: DepartmentFormProps) {
  const { showToast } = useToast();
  const [name, setName] = useState(department?.name || "");
  const [description, setDescription] = useState(department?.description || "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = { name, description: description || null };

    if (department) {
      const { error } = await supabase.from("departments").update(payload).eq("id", department.id);
      if (error) { showToast("Failed: " + error.message, "error"); setSaving(false); return; }
    } else {
      const { error } = await supabase.from("departments").insert(payload);
      if (error) { showToast("Failed: " + error.message, "error"); setSaving(false); return; }
    }

    showToast(department ? "Department updated!" : "Department created!", "success");
    setSaving(false);
    onSaved();
  }

  return (
    <Card glass className="p-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input id="dept-name" label="Department Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Textarea id="dept-desc" label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : department ? "Update" : "Create"}</Button>
          <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </Card>
  );
}
