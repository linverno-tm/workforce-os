import Link from "next/link";
import { requireManager } from "@/lib/auth/guard";
import { listEmployeesForManager } from "@/lib/db/employees";
import { NewEmployeeForm } from "./new-employee-form";

export default async function EmployeesPage() {
  const session = await requireManager();
  const employees = await listEmployeesForManager(session.managerId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900">Xodimlar</h1>
        <p className="text-sm text-neutral-600">
          Yangi xodim qo&apos;shing va uning oylik sozlamalarini belgilang.
        </p>
      </div>

      <NewEmployeeForm />

      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 text-left text-xs font-medium uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-2">Ism-familiya</th>
              <th className="px-4 py-2">Ish boshlagan</th>
              <th className="px-4 py-2">Holati</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {employees.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-neutral-500">
                  Hozircha xodimlar yo&apos;q
                </td>
              </tr>
            )}
            {employees.map((e) => (
              <tr key={e.id}>
                <td className="px-4 py-2 font-medium text-neutral-900">
                  {e.full_name}
                </td>
                <td className="px-4 py-2 text-neutral-600">{e.start_date}</td>
                <td className="px-4 py-2">
                  {e.is_active ? (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                      Faol
                    </span>
                  ) : (
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                      Faol emas
                    </span>
                  )}
                </td>
                <td className="px-4 py-2 text-right">
                  <Link
                    href={`/dashboard/employees/${e.id}`}
                    className="text-sm font-medium text-neutral-900 underline"
                  >
                    Batafsil
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
