export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  face_descriptor: number[];
  created_at: string;
  department_id?: string;
  employee_code?: string;
  is_active?: boolean;
  profile_id?: string;
}

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  check_in_time: string;
  check_out_time: string | null;
  total_hours: number | null;
  date?: string;
  method?: "face" | "manual" | "biometric";
  status?: AttendanceStatus;
  effective_hours?: number | null;
  break_hours?: number | null;
  breaks?: Break[];
  employees?: { name: string; department: string };
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: "admin" | "employee";
  created_at: string;
}

export type AttendanceStatus = "present" | "absent" | "half_day" | "on_leave" | "holiday" | "weekend";

export interface Department {
  id: string;
  name: string;
  description: string | null;
  head_employee_id: string | null;
  created_at?: string;
}

export interface EmployeeDetails {
  id: string;
  employee_id: string;
  title: string | null;
  gender: string | null;
  mobile: string | null;
  date_of_birth: string | null;
  blood_group: string | null;
  father_name: string | null;
  mother_name: string | null;
  marital_status: string | null;
  spouse_name: string | null;
  date_of_joining: string | null;
  probation_end_date: string | null;
  confirmation_date: string | null;
  employee_type: string | null;
  designation: string | null;
  reporting_manager_id: string | null;
  pan_number: string | null;
  aadhar_number: string | null;
  passport_number: string | null;
  passport_expiry: string | null;
  current_address_line1: string | null;
  current_address_line2: string | null;
  current_address_city: string | null;
  current_address_state: string | null;
  current_address_pincode: string | null;
  current_address_country: string | null;
  permanent_address_line1: string | null;
  permanent_address_line2: string | null;
  permanent_address_city: string | null;
  permanent_address_state: string | null;
  permanent_address_pincode: string | null;
  permanent_address_country: string | null;
  emergency_contact_name: string | null;
  emergency_contact_relation: string | null;
  emergency_contact_phone: string | null;
}

export interface EmployeeEducation {
  id: string;
  employee_id: string;
  degree: string;
  institution: string;
  year_of_passing: number | null;
  percentage: string | null;
  specialization: string | null;
}

export interface LeaveType {
  id: string;
  name: string;
  code: string;
  default_days_per_year: number;
  is_paid: boolean;
  is_carry_forward: boolean;
  color: string;
}

export interface LeaveBalance {
  id: string;
  employee_id: string;
  leave_type_id: string;
  year: number;
  total_days: number;
  used_days: number;
  carried_forward_days: number;
  leave_types?: LeaveType;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  leave_type_id: string;
  start_date: string;
  end_date: string;
  days_count: number;
  is_half_day: boolean;
  half_day_period: "first_half" | "second_half" | null;
  reason: string;
  status: "pending" | "approved" | "rejected" | "cancelled";
  reviewed_by: string | null;
  reviewed_on: string | null;
  reviewer_comment: string | null;
  created_at: string;
  leave_types?: LeaveType;
  employees?: { name: string; department: string; email?: string };
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  type: "public" | "restricted" | "company";
  is_optional: boolean;
  year: number;
}

export interface Break {
  id: string;
  attendance_id: string;
  break_start: string;
  break_end: string | null;
  break_type: "lunch" | "tea" | "general";
  duration_minutes: number | null;
}

export interface WhoIsInEntry {
  employee_id: string;
  name: string;
  department: string;
  check_in_time: string;
}

export interface DashboardStats {
  present_today: number;
  on_leave_today: number;
  avg_hours: number;
}

export interface EmployeeWithDetails extends Employee {
  employee_details?: EmployeeDetails;
  departments?: Department;
}
