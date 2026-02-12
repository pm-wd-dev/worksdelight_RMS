"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import HolidayForm from "./HolidayForm";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/leave-utils";
import type { Holiday } from "@/lib/types";

export default function HolidayManager() {
  const { showToast } = useToast();
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Holiday | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchHolidays();
  }, [yearFilter]);

  async function fetchHolidays() {
    const { data } = await supabase
      .from("holidays")
      .select("*")
      .eq("year", yearFilter)
      .order("date", { ascending: true });
    if (data) setHolidays(data as Holiday[]);
    setLoading(false);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("holidays").delete().eq("id", id);
    if (error) {
      showToast("Failed: " + error.message, "error");
    } else {
      showToast("Holiday deleted", "success");
      setHolidays((prev) => prev.filter((h) => h.id !== id));
    }
  }

  function handleSaved() {
    setShowForm(false);
    setEditing(null);
    fetchHolidays();
  }

  if (loading) return <div className="text-sm text-[#666] py-4">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-black">Holidays</h3>
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(parseInt(e.target.value))}
            className="text-sm border border-[#E5E7EB] rounded-lg px-2 py-1"
          >
            {[2024, 2025, 2026].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <Button size="sm" onClick={() => { setEditing(null); setShowForm(true); }}>
          Add Holiday
        </Button>
      </div>

      {showForm && (
        <HolidayForm
          holiday={editing}
          onSaved={handleSaved}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      {holidays.length === 0 ? (
        <EmptyState message="No holidays" description={`No holidays configured for ${yearFilter}`} />
      ) : (
        <Card glass className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F9F9F9]">
                <th className="text-left px-4 py-3 font-medium text-[#666]">Name</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Date</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Type</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Optional</th>
                <th className="text-left px-4 py-3 font-medium text-[#666]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {holidays.map((h) => (
                <tr key={h.id} className="border-b border-[#E5E7EB] last:border-0">
                  <td className="px-4 py-3 text-black font-medium">{h.name}</td>
                  <td className="px-4 py-3 text-black">{formatDate(h.date)}</td>
                  <td className="px-4 py-3"><Badge variant="info">{h.type}</Badge></td>
                  <td className="px-4 py-3">
                    <Badge variant={h.is_optional ? "warning" : "neutral"}>{h.is_optional ? "Yes" : "No"}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => { setEditing(h); setShowForm(true); }}>Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(h.id)}>Delete</Button>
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
