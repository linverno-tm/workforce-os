import { notFound } from "next/navigation";
import { findEmployeeByToken } from "@/lib/db/employees";
import { findManagerById } from "@/lib/db/managers";
import { findAttendanceForDate } from "@/lib/db/attendance";
import { findSalesPeriod } from "@/lib/db/sales-periods";
import { currentSalesPeriod, todayTashkentString } from "@/lib/period/period";
import { CheckinButton } from "./checkin-button";
import { EmployeeSalesForm } from "./employee-sales-form";

const statusLabel: Record<string, string> = {
  pending: "Kutilmoqda",
  approved: "Tasdiqlangan",
  rejected: "Rad etilgan (qayta kiriting)",
};

export default async function EmployeeCheckinPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const employee = await findEmployeeByToken(token);
  if (!employee || !employee.is_active) {
    notFound();
  }

  const manager = await findManagerById(employee.manager_id);
  const today = todayTashkentString();
  const todaysAttendance = await findAttendanceForDate(employee.id, today);
  const period = currentSalesPeriod();
  const currentPeriodRow = await findSalesPeriod(
    employee.id,
    period.periodStart,
    period.periodEnd
  );

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-8 px-4 py-10">
      <div className="text-center">
        <p className="text-sm text-neutral-500">{manager?.organization_name}</p>
        <h1 className="text-xl font-semibold text-neutral-900">
          Salom, {employee.full_name}
        </h1>
      </div>

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-900">
          Bugungi davomat ({today})
        </h2>
        {todaysAttendance ? (
          <p className="text-sm text-neutral-700">
            Siz bugun{" "}
            {new Date(todaysAttendance.checkin_time).toLocaleTimeString("uz-UZ", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "Asia/Tashkent",
            })}
            &apos;da check-in qilgansiz.
          </p>
        ) : (
          <CheckinButton token={token} />
        )}
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-900">
          Joriy davr savdosi ({period.periodStart} — {period.periodEnd})
        </h2>
        {currentPeriodRow && (
          <p className="mb-3 text-sm text-neutral-600">
            Holati: {statusLabel[currentPeriodRow.status]}
          </p>
        )}
        <EmployeeSalesForm
          token={token}
          periodStart={period.periodStart}
          periodEnd={period.periodEnd}
          defaultAmount={currentPeriodRow?.amount ?? undefined}
          disabled={currentPeriodRow?.status === "approved"}
        />
      </section>
    </div>
  );
}
