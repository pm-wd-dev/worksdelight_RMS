"use client";

import { useParams } from "next/navigation";
import AdminGuard from "@/components/auth/AdminGuard";
import EmployeeProfileTabs from "@/components/people/EmployeeProfileTabs";

export default function EmployeeProfilePage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <AdminGuard>
      <div className="max-w-4xl mx-auto">
        <EmployeeProfileTabs employeeId={id} />
      </div>
    </AdminGuard>
  );
}
