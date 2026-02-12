"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import DepartmentForm from "./DepartmentForm";
import { useToast } from "@/components/ui/Toast";
import type { Department } from "@/lib/types";

export default function DepartmentList() {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState<(Department & { employee_count?: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Department | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  async function fetchDepartments() {
    const { data } = await supabase.from("departments").select("*").order("name");

    if (data) {
      // Get employee counts
      const depts = await Promise.all(
        (data as Department[]).map(async (d) => {
          const { count } = await supabase
            .from("employees")
            .select("id", { count: "exact", head: true })
            .eq("department_id", d.id);
          return { ...d, employee_count: count || 0 };
        })
      );
      setDepartments(depts);
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("departments").delete().eq("id", id);
    if (error) {
      showToast("Failed: " + error.message, "error");
    } else {
      showToast("Department deleted", "success");
      setDepartments((prev) => prev.filter((d) => d.id !== id));
    }
  }

  function handleSaved() {
    setShowForm(false);
    setEditing(null);
    fetchDepartments();
  }

  if (loading) return <div className="text-sm text-[#666] py-4">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-black">Departments</h3>
        <Button size="sm" onClick={() => { setEditing(null); setShowForm(true); }}>Add Department</Button>
      </div>

      {showForm && (
        <DepartmentForm
          department={editing}
          onSaved={handleSaved}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      {departments.length === 0 ? (
        <EmptyState message="No departments" description="Create departments to organize your team" />
      ) : (
        <Card glass className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F9F9F9]">
                <th className="text-left px-4 py-3 font-medium text-[#666]">Name</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Description</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Employees</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((d) => (
                <tr key={d.id} className="border-b border-[#E5E7EB] last:border-0">
                  <td className="px-4 py-3 text-black font-medium">{d.name}</td>
                  <td className="px-4 py-3 text-[#666]">{d.description || "—"}</td>
                  <td className="px-4 py-3 text-black">{d.employee_count}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => { setEditing(d); setShowForm(true); }}>Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(d.id)}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
