"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { generateMonthlyPayrollAction } from "@/app/actions/payroll";
import { currentMonthKey } from "@/lib/period/period";

export function GeneratePayrollForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [month, setMonth] = useState(
    searchParams.get("month") ?? currentMonthKey()
  );
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-neutral-200 bg-white p-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">
          Oy
        </label>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await generateMonthlyPayrollAction(month);
            if (result.error) {
              setMessage(result.error);
            } else {
              setMessage(
                `${result.processedCount ?? 0} ta xodim uchun hisoblandi`
              );
              router.push(`/dashboard/payroll?month=${month}`);
            }
          })
        }
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending ? "Hisoblanmoqda..." : "Oylikni hisoblash"}
      </button>
      {message && <p className="text-sm text-neutral-600">{message}</p>}
    </div>
  );
}
