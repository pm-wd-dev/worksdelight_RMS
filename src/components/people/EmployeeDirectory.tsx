"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import SearchInput from "@/components/ui/SearchInput";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import EmployeeCard from "./EmployeeCard";
import type { Employee, Department } from "@/lib/types";

type FilterStatus = "active" | "inactive" | "all";

export default function EmployeeDirectory() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("active");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("departments").select("id, name").order("name").then(({ data }) => {
      if (data) setDepartments(data as Department[]);
    });
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [departmentId, statusFilter]);

  async function fetchEmployees() {
    setLoading(true);
    let query = supabase
      .from("employees")
      .select("*, employee_details(designation, mobile), departments(name)")
      .order("name");

    if (statusFilter === "active") query = query.eq("is_active", true);
    else if (statusFilter === "inactive") query = query.eq("is_active", false);

    if (departmentId) query = query.eq("department_id", departmentId);

    const { data } = await query;
    if (data) setEmployees(data as Employee[]);
    setLoading(false);
  }

  const filtered = search
    ? employees.filter(
        (e) =>
          e.name.toLowerCase().includes(search.toLowerCase()) ||
          e.email?.toLowerCase().includes(search.toLowerCase()) ||
          e.employee_code?.toLowerCase().includes(search.toLowerCase())
      )
    : employees;

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchInput
            placeholder="Search by name, email, or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className="!w-auto min-w-[150px]">
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </Select>
        <div className="flex gap-1">
          {(["active", "inactive", "all"] as const).map((s) => (
            <Button
              key={s}
              variant={statusFilter === s ? "primary" : "ghost"}
              size="sm"
              onClick={() => setStatusFilter(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center text-sm text-[#666] py-8">Loading employees...</div>
      ) : filtered.length === 0 ? (
        <EmptyState message="No employees found" description="Try adjusting your filters" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((emp) => (
            <EmployeeCard key={emp.id} employee={emp} />
          ))}
        </div>
      )}
    </div>
  );
}
