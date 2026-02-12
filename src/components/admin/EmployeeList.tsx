"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import type { Employee } from "@/lib/types";

export default function EmployeeList() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchEmployees();
  }, []);

  async function fetchEmployees() {
    setLoading(true);
    const { data } = await supabase
      .from("employees")
      .select("id, name, email, department, created_at")
      .order("created_at", { ascending: false });
    setEmployees((data as Employee[]) || []);
    setLoading(false);
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    const { error } = await supabase.from("employees").delete().eq("id", deleteTarget.id);
    if (error) {
      showToast("Failed to delete: " + error.message, "error");
    } else {
      showToast(`${deleteTarget.name} deleted`, "success");
      setEmployees((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    }
    setDeleteTarget(null);
  }

  return (
    <>
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Employee"
        message={`Delete employee "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Card glass className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#E5E7EB]">
                <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                  Name
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                  Email
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                  Department
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                  Registered
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-[#999]">
                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-[#999]">
                    No employees registered yet.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#F9F9F9] transition-colors">
                    <td className="px-5 py-3.5 text-sm text-black font-medium">
                      {emp.name}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[#666]">
                      {emp.email || "-"}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[#666]">
                      {emp.department || "-"}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[#666]">
                      {new Date(emp.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setDeleteTarget({ id: emp.id, name: emp.name })}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
