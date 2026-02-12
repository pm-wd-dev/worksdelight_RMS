"use client";

import Link from "next/link";
import AdminGuard from "@/components/auth/AdminGuard";
import Button from "@/components/ui/Button";
import EmployeeDirectory from "@/components/people/EmployeeDirectory";

export default function PeoplePage() {
  return (
    <AdminGuard>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-black">People Directory</h2>
            <p className="text-sm text-[#666]">Manage employees and organizational structure</p>
          </div>
          <div className="flex gap-3">
            <Link href="/people/departments">
              <Button variant="secondary" size="sm">Departments</Button>
            </Link>
            <Link href="/attendance/muster">
              <Button variant="secondary" size="sm">Muster</Button>
            </Link>
          </div>
        </div>

        <EmployeeDirectory />
      </div>
    </AdminGuard>
  );
}
