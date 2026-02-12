"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Tabs from "@/components/ui/Tabs";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmployeeInfoTab from "./EmployeeInfoTab";
import PersonalInfoTab from "./PersonalInfoTab";
import JoiningDetailsTab from "./JoiningDetailsTab";
import IdentityTab from "./IdentityTab";
import EducationTab from "./EducationTab";
import AddressTab from "./AddressTab";
import EmergencyContactTab from "./EmergencyContactTab";
import type { Employee, EmployeeDetails, Department } from "@/lib/types";

interface EmployeeProfileTabsProps {
  employeeId: string;
  readOnly?: boolean;
  restrictedEdit?: boolean; // non-admin self-edit: only mobile, address, emergency
}

const tabDefs = [
  { id: "info", label: "Employee Info" },
  { id: "personal", label: "Personal" },
  { id: "joining", label: "Joining" },
  { id: "identity", label: "Identity" },
  { id: "education", label: "Education" },
  { id: "address", label: "Address" },
  { id: "emergency", label: "Emergency" },
];

export default function EmployeeProfileTabs({ employeeId, readOnly = false, restrictedEdit = false }: EmployeeProfileTabsProps) {
  const [activeTab, setActiveTab] = useState("info");
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [details, setDetails] = useState<EmployeeDetails | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [employeeId]);

  async function loadData() {
    setLoading(true);

    const [empRes, detailsRes, deptRes] = await Promise.all([
      supabase.from("employees").select("*").eq("id", employeeId).single(),
      supabase.from("employee_details").select("*").eq("employee_id", employeeId).single(),
      supabase.from("departments").select("*").order("name"),
    ]);

    if (empRes.data) setEmployee(empRes.data as Employee);
    if (detailsRes.data) setDetails(detailsRes.data as EmployeeDetails);
    if (deptRes.data) setDepartments(deptRes.data as Department[]);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!employee) {
    return <p className="text-center text-[#666] py-12">Employee not found.</p>;
  }

  const canEdit = !readOnly;
  const isRestricted = restrictedEdit;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card glass className="p-6">
        <div className="flex items-center gap-4">
          <Avatar name={employee.name} size="lg" />
          <div>
            <h2 className="text-lg font-bold text-black">{employee.name}</h2>
            <p className="text-sm text-[#666]">{details?.designation || employee.department || "—"}</p>
            <div className="flex gap-2 mt-1">
              {employee.employee_code && <Badge variant="info">#{employee.employee_code}</Badge>}
              {employee.is_active === false && <Badge variant="danger">Inactive</Badge>}
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Card glass className="overflow-hidden">
        <Tabs tabs={tabDefs} activeTab={activeTab} onChange={setActiveTab} />
        <div className="p-6">
          {activeTab === "info" && (
            <EmployeeInfoTab
              employee={employee}
              details={details}
              departments={departments}
              canEdit={canEdit && !isRestricted}
              onSaved={loadData}
            />
          )}
          {activeTab === "personal" && (
            <PersonalInfoTab details={details} employeeId={employeeId} canEdit={canEdit && !isRestricted} onSaved={loadData} />
          )}
          {activeTab === "joining" && (
            <JoiningDetailsTab details={details} employeeId={employeeId} canEdit={canEdit && !isRestricted} onSaved={loadData} />
          )}
          {activeTab === "identity" && (
            <IdentityTab details={details} employeeId={employeeId} canEdit={canEdit && !isRestricted} onSaved={loadData} />
          )}
          {activeTab === "education" && (
            <EducationTab employeeId={employeeId} canEdit={canEdit && !isRestricted} />
          )}
          {activeTab === "address" && (
            <AddressTab details={details} employeeId={employeeId} canEdit={canEdit} onSaved={loadData} />
          )}
          {activeTab === "emergency" && (
            <EmergencyContactTab details={details} employeeId={employeeId} canEdit={canEdit} onSaved={loadData} />
          )}
        </div>
      </Card>
    </div>
  );
}
