"use client";

import { useActionState } from "react";
import {
  updatePayrollSettingsAction,
  type FormState,
} from "@/app/actions/employees";

const initialState: FormState = {};

export function PayrollSettingsForm({
  employeeId,
  defaultEffectiveDate,
}: {
  employeeId: string;
  defaultEffectiveDate: string;
}) {
  const [state, formAction, pending] = useActionState(
    updatePayrollSettingsAction.bind(null, employeeId),
    initialState
  );

  return (
    <form action={formAction} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">
          Fiksa oylik
        </label>
        <input
          type="number"
          name="fixedSalary"
          min={0}
          step="any"
          required
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">
          Oylik reja
        </label>
        <input
          type="number"
          name="monthlyPlan"
          min={0}
          step="any"
          required
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">
          Bonus stavkasi
        </label>
        <input
          type="number"
          name="bonusPerUnit"
          min={0}
          step="any"
          required
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">
          Amal qilish sanasi
        </label>
        <input
          type="date"
          name="effectiveDate"
          defaultValue={defaultEffectiveDate}
          required
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="col-span-full flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {pending ? "Saqlanmoqda..." : "Yangi sozlamani saqlash"}
        </button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state.success && (
          <p className="text-sm text-green-700">Saqlandi</p>
        )}
      </div>
    </form>
  );
}
