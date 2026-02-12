"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Card from "@/components/ui/Card";
import AdminTabs from "@/components/admin/AdminTabs";
import AdminDashboard from "@/components/admin/AdminDashboard";
import EmployeeList from "@/components/admin/EmployeeList";
import RegisterEmployee from "@/components/admin/RegisterEmployee";
import AttendanceView from "@/components/admin/AttendanceView";
import LeaveTypeManager from "@/components/admin/LeaveTypeManager";
import HolidayManager from "@/components/admin/HolidayManager";
import LeaveApprovalQueue from "@/components/leaves/LeaveApprovalQueue";

export default function AdminPage() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");

  if (profile && profile.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto text-center py-20">
        <Card glass className="p-8">
          <div className="mb-4">
            <svg className="w-12 h-12 mx-auto text-[#999]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-black mb-2">Admin Access Required</h2>
          <p className="text-[#666]">
            You need admin privileges to access this page. Contact your administrator.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-black">Admin Panel</h2>
        <p className="text-sm text-[#666]">Manage employees, leaves, holidays, and attendance</p>
      </div>

      <Card glass className="overflow-hidden">
        <AdminTabs activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="p-6">
          {activeTab === "dashboard" && <AdminDashboard />}
          {activeTab === "employees" && <EmployeeList />}
          {activeTab === "register" && <RegisterEmployee />}
          {activeTab === "attendance" && <AttendanceView />}
          {activeTab === "leave-types" && <LeaveTypeManager />}
          {activeTab === "holidays" && <HolidayManager />}
          {activeTab === "leave-approvals" && <LeaveApprovalQueue />}
        </div>
      </Card>
    </div>
  );
}
