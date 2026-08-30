import { requireManager } from "@/lib/auth/guard";
import { listMonthlyPayrollForManager } from "@/lib/db/monthly-payroll";
import { currentMonthKey } from "@/lib/period/period";
import { GeneratePayrollForm } from "./generate-payroll-form";

function formatMoney(amount: number): string {
  return new Intl.NumberFormat("uz-UZ").format(Math.round(amount)) + " so'm";
}

export default async function PayrollPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const session = await requireManager();
  const { month: monthParam } = await searchParams;
  const month = monthParam ?? currentMonthKey();

  const rows = await listMonthlyPayrollForManager(session.managerId, month);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900">
          Oylik hisob-kitob
        </h1>
        <p className="text-sm text-neutral-600">
          Tanlangan oy uchun tasdiqlangan savdo davrlari asosida oylikni
          hisoblang.
        </p>
      </div>

      <GeneratePayrollForm />

      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-left text-xs font-medium uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-2">Xodim</th>
              <th className="px-4 py-2">Jami savdo</th>
              <th className="px-4 py-2">Fiksa oylik</th>
              <th className="px-4 py-2">Reja</th>
              <th className="px-4 py-2">Hisoblangan oylik</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-neutral-500">
                  {month} uchun hali hisoblanmagan
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2 font-medium text-neutral-900">
                  {r.full_name}
                </td>
                <td className="px-4 py-2">{formatMoney(r.total_sales)}</td>
                <td className="px-4 py-2">{formatMoney(r.fixed_salary)}</td>
                <td className="px-4 py-2">{formatMoney(r.monthly_plan)}</td>
                <td className="px-4 py-2 font-semibold">
                  {formatMoney(r.calculated_amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
