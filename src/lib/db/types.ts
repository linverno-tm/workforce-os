export interface ManagerRow {
  id: string;
  email: string;
  password_hash: string;
  organization_name: string;
  work_start_time: string;
  created_at: string;
}

export interface EmployeeRow {
  id: string;
  manager_id: string;
  full_name: string;
  token: string;
  start_date: string;
  is_active: number;
  created_at: string;
}

export interface PayrollSettingsRow {
  id: string;
  employee_id: string;
  fixed_salary: number;
  monthly_plan: number;
  bonus_per_unit: number;
  effective_date: string;
  created_at: string;
}

export interface AttendanceRow {
  id: string;
  employee_id: string;
  date: string;
  checkin_time: string;
  is_late: number;
  uniform_approved: number | null;
  approved_by_manager_id: string | null;
  approved_at: string | null;
}

export type SalesPeriodStatus = "pending" | "approved" | "rejected";
export type EnteredBy = "employee" | "manager";

export interface SalesPeriodRow {
  id: string;
  employee_id: string;
  period_start: string;
  period_end: string;
  amount: number | null;
  status: SalesPeriodStatus;
  entered_by: EnteredBy;
  entered_at: string | null;
  reviewed_by_manager_id: string | null;
  reviewed_at: string | null;
}

export interface MonthlyPayrollRow {
  id: string;
  employee_id: string;
  month: string;
  total_sales: number;
  fixed_salary: number;
  monthly_plan: number;
  bonus_per_unit: number;
  calculated_amount: number;
  calculated_at: string;
}
