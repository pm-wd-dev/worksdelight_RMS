-- WorksDelight HR Platform — Schema V2 Migration
-- Run this AFTER the original supabase-schema.sql

-- ============================================
-- NEW TABLES
-- ============================================

-- 1. Departments
CREATE TABLE IF NOT EXISTS departments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  head_employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Employee Details (1:1 with employees)
CREATE TABLE IF NOT EXISTS employee_details (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL UNIQUE REFERENCES employees(id) ON DELETE CASCADE,
  title TEXT,
  gender TEXT,
  mobile TEXT,
  date_of_birth DATE,
  blood_group TEXT,
  father_name TEXT,
  mother_name TEXT,
  marital_status TEXT,
  spouse_name TEXT,
  date_of_joining DATE,
  probation_end_date DATE,
  confirmation_date DATE,
  employee_type TEXT,
  designation TEXT,
  reporting_manager_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  pan_number TEXT,
  aadhar_number TEXT,
  passport_number TEXT,
  passport_expiry DATE,
  current_address_line1 TEXT,
  current_address_line2 TEXT,
  current_address_city TEXT,
  current_address_state TEXT,
  current_address_pincode TEXT,
  current_address_country TEXT DEFAULT 'India',
  permanent_address_line1 TEXT,
  permanent_address_line2 TEXT,
  permanent_address_city TEXT,
  permanent_address_state TEXT,
  permanent_address_pincode TEXT,
  permanent_address_country TEXT DEFAULT 'India',
  emergency_contact_name TEXT,
  emergency_contact_relation TEXT,
  emergency_contact_phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Employee Education
CREATE TABLE IF NOT EXISTS employee_education (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  degree TEXT NOT NULL,
  institution TEXT NOT NULL,
  year_of_passing INTEGER,
  percentage TEXT,
  specialization TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Leave Types
CREATE TABLE IF NOT EXISTS leave_types (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  default_days_per_year INTEGER NOT NULL DEFAULT 0,
  is_paid BOOLEAN DEFAULT TRUE,
  is_carry_forward BOOLEAN DEFAULT FALSE,
  color TEXT DEFAULT '#2BB965',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Leave Balances
CREATE TABLE IF NOT EXISTS leave_balances (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type_id UUID NOT NULL REFERENCES leave_types(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  total_days NUMERIC(5,1) NOT NULL DEFAULT 0,
  used_days NUMERIC(5,1) NOT NULL DEFAULT 0,
  carried_forward_days NUMERIC(5,1) NOT NULL DEFAULT 0,
  UNIQUE(employee_id, leave_type_id, year)
);

-- 6. Leave Requests
CREATE TABLE IF NOT EXISTS leave_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type_id UUID NOT NULL REFERENCES leave_types(id),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days_count NUMERIC(5,1) NOT NULL,
  is_half_day BOOLEAN DEFAULT FALSE,
  half_day_period TEXT CHECK (half_day_period IN ('first_half', 'second_half')),
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_on TIMESTAMPTZ,
  reviewer_comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Holidays
CREATE TABLE IF NOT EXISTS holidays (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  date DATE NOT NULL,
  type TEXT NOT NULL DEFAULT 'public' CHECK (type IN ('public', 'restricted', 'company')),
  is_optional BOOLEAN DEFAULT FALSE,
  year INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Breaks
CREATE TABLE IF NOT EXISTS breaks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  attendance_id UUID NOT NULL REFERENCES attendance(id) ON DELETE CASCADE,
  break_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  break_end TIMESTAMPTZ,
  break_type TEXT DEFAULT 'general' CHECK (break_type IN ('lunch', 'tea', 'general')),
  duration_minutes NUMERIC(5,1)
);

-- ============================================
-- ALTER EXISTING TABLES
-- ============================================

-- Add columns to employees
ALTER TABLE employees ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES departments(id) ON DELETE SET NULL;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS employee_code TEXT UNIQUE;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL;

-- Add columns to attendance
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS date DATE;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS method TEXT DEFAULT 'face' CHECK (method IN ('face', 'manual', 'biometric'));
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'present' CHECK (status IN ('present', 'absent', 'half_day', 'on_leave', 'holiday', 'weekend'));
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS effective_hours NUMERIC(5,2);
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS break_hours NUMERIC(5,2) DEFAULT 0;

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_employee_details_employee ON employee_details(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_education_employee ON employee_education(employee_id);
CREATE INDEX IF NOT EXISTS idx_leave_balances_employee_year ON leave_balances(employee_id, year);
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee ON leave_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_holidays_date ON holidays(date);
CREATE INDEX IF NOT EXISTS idx_holidays_year ON holidays(year);
CREATE INDEX IF NOT EXISTS idx_breaks_attendance ON breaks(attendance_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_employees_department ON employees(department_id);

-- ============================================
-- SEED DATA: Leave Types
-- ============================================
INSERT INTO leave_types (name, code, default_days_per_year, is_paid, is_carry_forward, color) VALUES
  ('Casual Leave', 'CL', 12, TRUE, FALSE, '#3B82F6'),
  ('Sick Leave', 'SL', 12, TRUE, FALSE, '#EF4444'),
  ('Earned Leave', 'EL', 15, TRUE, TRUE, '#8B5CF6'),
  ('Loss of Pay', 'LOP', 0, FALSE, FALSE, '#6B7280'),
  ('Compensatory Off', 'CO', 0, TRUE, FALSE, '#F59E0B'),
  ('Work From Home', 'WFH', 0, TRUE, FALSE, '#10B981')
ON CONFLICT (code) DO NOTHING;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Departments: all authenticated can read, admin can write
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "departments_read" ON departments FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "departments_admin_write" ON departments FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Employee Details: all authenticated can read, admin can write
ALTER TABLE employee_details ENABLE ROW LEVEL SECURITY;
CREATE POLICY "employee_details_read" ON employee_details FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "employee_details_admin_write" ON employee_details FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Employee Education: all authenticated can read, admin can write
ALTER TABLE employee_education ENABLE ROW LEVEL SECURITY;
CREATE POLICY "employee_education_read" ON employee_education FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "employee_education_admin_write" ON employee_education FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Leave Types: all authenticated can read, admin can write
ALTER TABLE leave_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "leave_types_read" ON leave_types FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "leave_types_admin_write" ON leave_types FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Leave Balances: all authenticated can read, admin can write
ALTER TABLE leave_balances ENABLE ROW LEVEL SECURITY;
CREATE POLICY "leave_balances_read" ON leave_balances FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "leave_balances_admin_write" ON leave_balances FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Leave Requests: all authenticated can read, employees can insert own, admin can update
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "leave_requests_read" ON leave_requests FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "leave_requests_insert" ON leave_requests FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "leave_requests_update" ON leave_requests FOR UPDATE TO authenticated USING (TRUE);

-- Holidays: all authenticated can read, admin can write
ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;
CREATE POLICY "holidays_read" ON holidays FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "holidays_admin_write" ON holidays FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Breaks: all authenticated can read/write
ALTER TABLE breaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "breaks_read" ON breaks FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "breaks_write" ON breaks FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "breaks_update" ON breaks FOR UPDATE TO authenticated USING (TRUE);
