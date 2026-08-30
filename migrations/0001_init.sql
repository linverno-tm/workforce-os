-- Workforce OS initial schema
-- Money amounts are stored in so'm as INTEGER (no fractional tiyin in practice for salaries here).

CREATE TABLE managers (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  organization_name TEXT NOT NULL,
  -- Ish boshlanish vaqti (HH:MM, 24-soat), davomatda "kech qoldi" belgisini
  -- hisoblash uchun ishlatiladi. Menejer profil sozlamalarida o'zgartira oladi.
  work_start_time TEXT NOT NULL DEFAULT '09:00',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE employees (
  id TEXT PRIMARY KEY,
  manager_id TEXT NOT NULL REFERENCES managers(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  start_date TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_employees_manager ON employees(manager_id);
CREATE INDEX idx_employees_token ON employees(token);

-- Har bir o'zgarish yangi qator sifatida qo'shiladi (tarixni yo'qotmaslik uchun).
-- Berilgan sana uchun amaldagi sozlama: effective_date <= sana bo'lgan eng so'nggi yozuv.
CREATE TABLE employee_payroll_settings (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  fixed_salary REAL NOT NULL,
  monthly_plan REAL NOT NULL,
  bonus_per_unit REAL NOT NULL,
  effective_date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_payroll_settings_employee ON employee_payroll_settings(employee_id, effective_date);

CREATE TABLE attendance (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  date TEXT NOT NULL, -- YYYY-MM-DD
  checkin_time TEXT NOT NULL, -- ISO 8601 timestamp, serverda qayd etiladi
  is_late INTEGER NOT NULL DEFAULT 0,
  uniform_approved INTEGER, -- NULL = kutilmoqda, 1 = tasdiqlangan, 0 = rad etilgan
  approved_by_manager_id TEXT REFERENCES managers(id),
  approved_at TEXT,
  UNIQUE(employee_id, date)
);

CREATE INDEX idx_attendance_employee_date ON attendance(employee_id, date);

CREATE TABLE sales_periods (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  period_start TEXT NOT NULL, -- YYYY-MM-DD
  period_end TEXT NOT NULL,   -- YYYY-MM-DD
  amount REAL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  entered_by TEXT NOT NULL CHECK (entered_by IN ('employee', 'manager')),
  entered_at TEXT,
  reviewed_by_manager_id TEXT REFERENCES managers(id),
  reviewed_at TEXT,
  UNIQUE(employee_id, period_start, period_end)
);

CREATE INDEX idx_sales_periods_employee ON sales_periods(employee_id, period_start);

-- Oy yakunida generatsiya qilinadigan yozuv (tarixni saqlash uchun).
CREATE TABLE monthly_payroll (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  month TEXT NOT NULL, -- YYYY-MM
  total_sales REAL NOT NULL,
  fixed_salary REAL NOT NULL,
  monthly_plan REAL NOT NULL,
  bonus_per_unit REAL NOT NULL,
  calculated_amount REAL NOT NULL,
  calculated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(employee_id, month)
);

CREATE INDEX idx_monthly_payroll_employee ON monthly_payroll(employee_id, month);
