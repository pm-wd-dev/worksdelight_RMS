"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmployeeProfileTabs from "@/components/people/EmployeeProfileTabs";
import Card from "@/components/ui/Card";

export default function ProfilePage() {
  const { profile } = useAuth();
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from("employees")
      .select("id")
      .eq("email", profile.email)
      .limit(1)
      .then(({ data }) => {
        if (data && data.length > 0) setEmployeeId(data[0].id);
        setLoading(false);
      });
  }, [profile]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!employeeId) {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <Card glass className="p-8">
          <h2 className="text-xl font-semibold text-black mb-2">No Employee Profile</h2>
          <p className="text-[#666]">
            Your account is not linked to an employee record. Contact your administrator.
          </p>
        </Card>
      </div>
    );
  }

  const isAdmin = profile?.role === "admin";

  return (
    <div className="max-w-4xl mx-auto">
      <EmployeeProfileTabs
        employeeId={employeeId}
        readOnly={false}
        restrictedEdit={!isAdmin}
      />
    </div>
  );
}
