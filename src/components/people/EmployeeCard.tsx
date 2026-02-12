"use client";

import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import type { Employee } from "@/lib/types";

interface EmployeeCardProps {
  employee: Employee & { employee_details?: { designation?: string | null; mobile?: string | null }; departments?: { name: string } | null };
}

export default function EmployeeCard({ employee }: EmployeeCardProps) {
  return (
    <Link href={`/people/${employee.id}`}>
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 hover:shadow-md transition-all duration-200 cursor-pointer">
        <div className="flex items-center gap-3 mb-3">
          <Avatar name={employee.name} size="lg" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-black truncate">{employee.name}</p>
            <p className="text-xs text-[#666] truncate">
              {employee.employee_details?.designation || employee.department || "—"}
            </p>
          </div>
          {employee.is_active === false && <Badge variant="danger">Inactive</Badge>}
        </div>

        <div className="space-y-1.5 text-xs text-[#666]">
          {employee.email && (
            <div className="flex items-center gap-2 truncate">
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="22 6 12 13 2 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {employee.email}
            </div>
          )}
          {employee.employee_details?.mobile && (
            <div className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                <line x1="12" y1="18" x2="12.01" y2="18" strokeLinecap="round" />
              </svg>
              {employee.employee_details.mobile}
            </div>
          )}
          {employee.departments?.name && (
            <Badge variant="info">{employee.departments.name}</Badge>
          )}
          {employee.employee_code && (
            <span className="text-[#999]">#{employee.employee_code}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
