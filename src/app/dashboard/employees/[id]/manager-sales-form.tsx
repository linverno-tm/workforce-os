"use client";

import { useActionState } from "react";
import { managerSetSalesAction } from "@/app/actions/sales";
import type { FormState } from "@/app/actions/employees";

const initialState: FormState = {};

export function ManagerSalesForm({
  employeeId,
  periodStart,
  periodEnd,
}: {
  employeeId: string;
  periodStart: string;
  periodEnd: string;
}) {
  const [state, formAction, pending] = useActionState(
    managerSetSalesAction.bind(null, employeeId),
    initialState
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="periodStart" value={periodStart} />
      <input type="hidden" name="periodEnd" value={periodEnd} />
      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">
          {periodStart} — {periodEnd} savdo summasi
        </label>
        <input
          type="number"
          name="amount"
          min={0}
          step="any"
          required
          className="w-48 rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending ? "Saqlanmoqda..." : "Kiritish va tasdiqlash"}
      </button>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
