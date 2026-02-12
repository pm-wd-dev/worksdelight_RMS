-- WorksDelight HR Platform — Full Database Schema
-- Run this ONCE in Supabase SQL Editor (Dashboard > SQL Editor > New Query)
-- Safe to re-run: uses IF NOT EXISTS / IF EXISTS / ON CONFLICT throughout

-- ============================================
-- PART 1: Core Tables
-- ============================================

-- Employees table
CREATE TABLE IF NOT EXISTS employees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  department TEXT,
  face_descriptor JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  check_in_time TIMESTAMPTZ NOT NULL,
  check_out_time TIMESTAMPTZ,
  total_hours REAL
);

CREATE INDEX IF NOT EXISTS idx_attendance_employee ON attendance(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_checkin ON attendance(check_in_time);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PART 2: Profiles (linked to auth.users)
-- ============================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  role TEXT DEFAULT 'employee' CHECK (role IN ('admin', 'employee')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'employee'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- PART 3: V2 Tables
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
-- PART 4: Alter Existing Tables (V2 columns)
-- ============================================

ALTER TABLE employees ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES departments(id) ON DELETE SET NULL;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS employee_code TEXT UNIQUE;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE attendance ADD COLUMN IF NOT EXISTS date DATE;
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS method TEXT DEFAULT 'face' CHECK (method IN ('face', 'manual', 'biometric'));
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'present' CHECK (status IN ('present', 'absent', 'half_day', 'on_leave', 'holiday', 'weekend'));
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS effective_hours NUMERIC(5,2);
ALTER TABLE attendance ADD COLUMN IF NOT EXISTS break_hours NUMERIC(5,2) DEFAULT 0;

-- ============================================
-- PART 5: Indexes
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
-- PART 6: Seed Data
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
-- PART 7: RLS Policies
-- ============================================

-- Profiles
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Employees
DROP POLICY IF EXISTS "Allow all on employees" ON employees;
DROP POLICY IF EXISTS "Authenticated users can read employees" ON employees;
CREATE POLICY "Authenticated users can read employees" ON employees
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert employees" ON employees;
CREATE POLICY "Authenticated users can insert employees" ON employees
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins can delete employees" ON employees;
CREATE POLICY "Admins can delete employees" ON employees
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Attendance
DROP POLICY IF EXISTS "Allow all on attendance" ON attendance;
DROP POLICY IF EXISTS "Authenticated users can read attendance" ON attendance;
CREATE POLICY "Authenticated users can read attendance" ON attendance
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can insert attendance" ON attendance;
CREATE POLICY "Authenticated users can insert attendance" ON attendance
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update attendance" ON attendance;
CREATE POLICY "Authenticated users can update attendance" ON attendance
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Departments
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "departments_read" ON departments;
CREATE POLICY "departments_read" ON departments FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "departments_admin_write" ON departments;
CREATE POLICY "departments_admin_write" ON departments FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Employee Details
ALTER TABLE employee_details ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "employee_details_read" ON employee_details;
CREATE POLICY "employee_details_read" ON employee_details FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "employee_details_admin_write" ON employee_details;
CREATE POLICY "employee_details_admin_write" ON employee_details FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Employee Education
ALTER TABLE employee_education ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "employee_education_read" ON employee_education;
CREATE POLICY "employee_education_read" ON employee_education FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "employee_education_admin_write" ON employee_education;
CREATE POLICY "employee_education_admin_write" ON employee_education FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Leave Types
ALTER TABLE leave_types ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "leave_types_read" ON leave_types;
CREATE POLICY "leave_types_read" ON leave_types FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "leave_types_admin_write" ON leave_types;
CREATE POLICY "leave_types_admin_write" ON leave_types FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Leave Balances
ALTER TABLE leave_balances ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "leave_balances_read" ON leave_balances;
CREATE POLICY "leave_balances_read" ON leave_balances FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "leave_balances_admin_write" ON leave_balances;
CREATE POLICY "leave_balances_admin_write" ON leave_balances FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Leave Requests
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "leave_requests_read" ON leave_requests;
CREATE POLICY "leave_requests_read" ON leave_requests FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "leave_requests_insert" ON leave_requests;
CREATE POLICY "leave_requests_insert" ON leave_requests FOR INSERT TO authenticated WITH CHECK (TRUE);
DROP POLICY IF EXISTS "leave_requests_update" ON leave_requests;
CREATE POLICY "leave_requests_update" ON leave_requests FOR UPDATE TO authenticated USING (TRUE);

-- Holidays
ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "holidays_read" ON holidays;
CREATE POLICY "holidays_read" ON holidays FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "holidays_admin_write" ON holidays;
CREATE POLICY "holidays_admin_write" ON holidays FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Breaks
ALTER TABLE breaks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "breaks_read" ON breaks;
CREATE POLICY "breaks_read" ON breaks FOR SELECT TO authenticated USING (TRUE);
DROP POLICY IF EXISTS "breaks_write" ON breaks;
CREATE POLICY "breaks_write" ON breaks FOR INSERT TO authenticated WITH CHECK (TRUE);
DROP POLICY IF EXISTS "breaks_update" ON breaks;
CREATE POLICY "breaks_update" ON breaks FOR UPDATE TO authenticated USING (TRUE);

-- ============================================
-- PART 8: Backfill profiles for existing users + set admin
-- ============================================

INSERT INTO profiles (id, email, full_name, role)
SELECT id, email, COALESCE(raw_user_meta_data->>'full_name', ''), 'employee'
FROM auth.users
ON CONFLICT (id) DO NOTHING;

UPDATE profiles SET role = 'admin' WHERE email = 'pm@worksdelight.com';
