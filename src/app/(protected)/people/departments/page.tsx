"use client";

import AdminGuard from "@/components/auth/AdminGuard";
import DepartmentList from "@/components/people/DepartmentList";

export default function DepartmentsPage() {
  return (
    <AdminGuard>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-black">Department Management</h2>
          <p className="text-sm text-[#666]">Organize your team into departments</p>
        </div>
        <DepartmentList />
      </div>
    </AdminGuard>
  );
}
