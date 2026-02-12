"use client";

import type { AttendanceRecord } from "@/lib/types";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

interface AttendanceTableProps {
  records: AttendanceRecord[];
  loading: boolean;
}

export default function AttendanceTable({ records, loading }: AttendanceTableProps) {
  return (
    <Card glass className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#E5E7EB]">
              <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                Employee
              </th>
              <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                Department
              </th>
              <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                Check In
              </th>
              <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                Check Out
              </th>
              <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                Hours
              </th>
              <th className="text-left px-5 py-3.5 text-xs font-medium text-[#999] uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-[#999]">
                  Loading records...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-[#999]">
                  No attendance records found.
                </td>
              </tr>
            ) : (
              records.map((r) => (
                <tr key={r.id} className="hover:bg-[#F9F9F9] transition-colors">
                  <td className="px-5 py-3.5 text-sm text-black font-medium">
                    {r.employees?.name || "Unknown"}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-[#666]">
                    {r.employees?.department || "-"}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-[#666]">
                    {new Date(r.check_in_time).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-[#666]">
                    {r.check_out_time ? new Date(r.check_out_time).toLocaleString() : "-"}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-[#666]">
                    {r.total_hours ? `${r.total_hours}h` : "-"}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={r.check_out_time ? "neutral" : "success"}>
                      {r.check_out_time ? "Completed" : "Active"}
                    </Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
