"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import LeaveTypeForm from "./LeaveTypeForm";
import { useToast } from "@/components/ui/Toast";
import type { LeaveType } from "@/lib/types";

export default function LeaveTypeManager() {
  const { showToast } = useToast();
  const [types, setTypes] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<LeaveType | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchTypes();
  }, []);

  async function fetchTypes() {
    const { data } = await supabase.from("leave_types").select("*").order("name");
    if (data) setTypes(data as LeaveType[]);
    setLoading(false);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("leave_types").delete().eq("id", id);
    if (error) {
      showToast("Failed to delete: " + error.message, "error");
    } else {
      showToast("Leave type deleted", "success");
      setTypes((prev) => prev.filter((t) => t.id !== id));
    }
  }

  function handleSaved() {
    setShowForm(false);
    setEditing(null);
    fetchTypes();
  }

  if (loading) return <div className="text-sm text-[#666] py-4">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-black">Leave Types</h3>
        <Button size="sm" onClick={() => { setEditing(null); setShowForm(true); }}>
          Add Type
        </Button>
      </div>

      {showForm && (
        <LeaveTypeForm
          leaveType={editing}
          onSaved={handleSaved}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      {types.length === 0 ? (
        <EmptyState message="No leave types" description="Add leave types for your organization" />
      ) : (
        <Card glass className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F9F9F9]">
                <th className="text-left px-4 py-3 font-medium text-[#666]">Name</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Code</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Days/Year</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Paid</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Carry Forward</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {types.map((t) => (
                <tr key={t.id} className="border-b border-[#E5E7EB] last:border-0">
                  <td className="px-4 py-3 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: t.color }} />
                    <span className="text-black font-medium">{t.name}</span>
                  </td>
                  <td className="px-4 py-3"><Badge variant="info">{t.code}</Badge></td>
                  <td className="px-4 py-3 text-black">{t.default_days_per_year}</td>
                  <td className="px-4 py-3">
                    <Badge variant={t.is_paid ? "success" : "neutral"}>{t.is_paid ? "Yes" : "No"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={t.is_carry_forward ? "success" : "neutral"}>{t.is_carry_forward ? "Yes" : "No"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => { setEditing(t); setShowForm(true); }}>
                        Edit
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(t.id)}>
                        Delete
                      </Button>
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
