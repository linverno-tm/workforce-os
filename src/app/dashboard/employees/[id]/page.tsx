import { notFound } from "next/navigation";
import { requireManager } from "@/lib/auth/guard";
import { findEmployeeById } from "@/lib/db/employees";
import { listPayrollSettingsHistory } from "@/lib/db/payroll-settings";
import { listAttendanceForEmployee } from "@/lib/db/attendance";
import { listSalesPeriodsForEmployee } from "@/lib/db/sales-periods";
import { listMonthlyPayrollForEmployee } from "@/lib/db/monthly-payroll";
import { currentSalesPeriod, todayTashkentString } from "@/lib/period/period";
import { PayrollSettingsForm } from "./payroll-settings-form";
import { UniformReviewButtons } from "./uniform-review-buttons";
import { SalesReviewButtons } from "./sales-review-buttons";
import { ManagerSalesForm } from "./manager-sales-form";
import { CopyLinkButton } from "./copy-link-button";
import { ToggleActiveButton } from "./toggle-active-button";

function formatMoney(amount: number): string {
  return new Intl.NumberFormat("uz-UZ").format(Math.round(amount)) + " so'm";
}

const statusLabel: Record<string, string> = {
  pending: "Kutilmoqda",
  approved: "Tasdiqlangan",
  rejected: "Rad etilgan",
};

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireManager();
  const employee = await findEmployeeById(id);
  if (!employee || employee.manager_id !== session.managerId) {
    notFound();
  }

  const [settingsHistory, attendance, salesPeriods, monthlyPayroll] =
    await Promise.all([
      listPayrollSettingsHistory(id),
      listAttendanceForEmployee(id),
      listSalesPeriodsForEmployee(id),
      listMonthlyPayrollForEmployee(id),
    ]);

  const currentSettings = settingsHistory[0];
  const period = currentSalesPeriod();
  const currentPeriodRow = salesPeriods.find(
    (p) => p.period_start === period.periodStart && p.period_end === period.periodEnd
  );

  const checkinUrl = `/checkin/${employee.token}`;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900">
            {employee.full_name}
          </h1>
          <p className="text-sm text-neutral-600">
            Ish boshlagan: {employee.start_date}
          </p>
        </div>
        <ToggleActiveButton
          employeeId={employee.id}
          isActive={!!employee.is_active}
        />
      </div>

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-2 text-sm font-semibold text-neutral-900">
          Xodim uchun check-in havolasi
        </h2>
        <div className="flex items-center gap-2">
          <input
            readOnly
            value={checkinUrl}
            className="w-full rounded-md border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-sm text-neutral-700"
          />
          <CopyLinkButton url={checkinUrl} />
        </div>
        <p className="mt-2 text-xs text-neutral-500">
          Bu havolani faqat shu xodimga bering — token orqali autentifikatsiya
          qilinadi, alohida login/parol talab qilinmaydi.
        </p>
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-900">
          Oylik sozlamalari
        </h2>
        {currentSettings ? (
          <div className="mb-4 grid grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-xs text-neutral-500">Fiksa oylik</div>
              <div className="font-medium">
                {formatMoney(currentSettings.fixed_salary)}
              </div>
            </div>
            <div>
              <div className="text-xs text-neutral-500">Oylik reja</div>
              <div className="font-medium">
                {formatMoney(currentSettings.monthly_plan)}
              </div>
            </div>
            <div>
              <div className="text-xs text-neutral-500">Bonus stavkasi</div>
              <div className="font-medium">{currentSettings.bonus_per_unit}</div>
            </div>
          </div>
        ) : (
          <p className="mb-4 text-sm text-neutral-500">Sozlamalar kiritilmagan</p>
        )}
        <PayrollSettingsForm
          employeeId={employee.id}
          defaultEffectiveDate={todayTashkentString()}
        />
        {settingsHistory.length > 1 && (
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-neutral-600">
              O&apos;zgarishlar tarixi ({settingsHistory.length})
            </summary>
            <ul className="mt-2 flex flex-col gap-1">
              {settingsHistory.map((s) => (
                <li key={s.id} className="text-xs text-neutral-600">
                  {s.effective_date}: fiksa {formatMoney(s.fixed_salary)}, reja{" "}
                  {formatMoney(s.monthly_plan)}, bonus {s.bonus_per_unit}
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-900">
          Joriy 10-kunlik davr ({period.periodStart} — {period.periodEnd})
        </h2>
        {currentPeriodRow ? (
          <div className="flex items-center justify-between text-sm">
            <span>
              Summa: <strong>{formatMoney(currentPeriodRow.amount ?? 0)}</strong>{" "}
              — {statusLabel[currentPeriodRow.status]} ({currentPeriodRow.entered_by})
            </span>
            {currentPeriodRow.status === "pending" && (
              <SalesReviewButtons salesPeriodId={currentPeriodRow.id} />
            )}
          </div>
        ) : (
          <p className="mb-3 text-sm text-neutral-500">
            Bu davr uchun hali summa kiritilmagan.
          </p>
        )}
        <div className="mt-3">
          <ManagerSalesForm
            employeeId={employee.id}
            periodStart={period.periodStart}
            periodEnd={period.periodEnd}
          />
        </div>
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-900">
          Savdo davrlari tarixi
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-neutral-500">
              <tr>
                <th className="py-1 pr-4">Davr</th>
                <th className="py-1 pr-4">Summa</th>
                <th className="py-1 pr-4">Holati</th>
                <th className="py-1 pr-4">Kim kiritdi</th>
                <th className="py-1" />
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {salesPeriods.map((p) => (
                <tr key={p.id}>
                  <td className="py-1 pr-4">
                    {p.period_start} — {p.period_end}
                  </td>
                  <td className="py-1 pr-4">
                    {p.amount != null ? formatMoney(p.amount) : "—"}
                  </td>
                  <td className="py-1 pr-4">{statusLabel[p.status]}</td>
                  <td className="py-1 pr-4">{p.entered_by}</td>
                  <td className="py-1">
                    {p.status === "pending" && (
                      <SalesReviewButtons salesPeriodId={p.id} />
                    )}
                  </td>
                </tr>
              ))}
              {salesPeriods.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-neutral-500">
                    Hali savdo yozuvlari yo&apos;q
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-900">Davomat</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-neutral-500">
              <tr>
                <th className="py-1 pr-4">Sana</th>
                <th className="py-1 pr-4">Check-in vaqti</th>
                <th className="py-1 pr-4">Kech qoldimi</th>
                <th className="py-1 pr-4">Uniforma</th>
                <th className="py-1" />
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {attendance.map((a) => (
                <tr key={a.id}>
                  <td className="py-1 pr-4">{a.date}</td>
                  <td className="py-1 pr-4">
                    {new Date(a.checkin_time).toLocaleTimeString("uz-UZ", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Asia/Tashkent",
                    })}
                  </td>
                  <td className="py-1 pr-4">{a.is_late ? "Ha" : "Yo'q"}</td>
                  <td className="py-1 pr-4">
                    {a.uniform_approved === null
                      ? "Kutilmoqda"
                      : a.uniform_approved
                        ? "Tasdiqlangan"
                        : "Tasdiqlanmagan"}
                  </td>
                  <td className="py-1">
                    {a.uniform_approved === null && (
                      <UniformReviewButtons attendanceId={a.id} />
                    )}
                  </td>
                </tr>
              ))}
              {attendance.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-neutral-500">
                    Hali davomat yozuvlari yo&apos;q
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-900">
          Oylik hisob-kitoblar tarixi
        </h2>
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-neutral-500">
            <tr>
              <th className="py-1 pr-4">Oy</th>
              <th className="py-1 pr-4">Jami savdo</th>
              <th className="py-1 pr-4">Hisoblangan oylik</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {monthlyPayroll.map((m) => (
              <tr key={m.id}>
                <td className="py-1 pr-4">{m.month}</td>
                <td className="py-1 pr-4">{formatMoney(m.total_sales)}</td>
                <td className="py-1 pr-4 font-medium">
                  {formatMoney(m.calculated_amount)}
                </td>
              </tr>
            ))}
            {monthlyPayroll.length === 0 && (
              <tr>
                <td colSpan={3} className="py-4 text-center text-neutral-500">
                  Hali hisoblanmagan
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
