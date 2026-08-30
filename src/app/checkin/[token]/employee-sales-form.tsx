"use client";

import { useActionState } from "react";
import { employeeSetSalesAction } from "@/app/actions/checkin";
import type { FormState } from "@/app/actions/employees";

const initialState: FormState = {};

export function EmployeeSalesForm({
  token,
  periodStart,
  periodEnd,
  defaultAmount,
  disabled,
}: {
  token: string;
  periodStart: string;
  periodEnd: string;
  defaultAmount?: number;
  disabled?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    employeeSetSalesAction.bind(null, token),
    initialState
  );

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="periodStart" value={periodStart} />
      <input type="hidden" name="periodEnd" value={periodEnd} />
      <div>
        <label className="mb-1 block text-sm font-medium text-neutral-700">
          Savdo summasi (so&apos;m)
        </label>
        <input
          type="number"
          name="amount"
          min={0}
          step="any"
          required
          disabled={disabled}
          defaultValue={defaultAmount}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm disabled:bg-neutral-100"
        />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && (
        <p className="text-sm text-green-700">
          Saqlandi, menejer tasdiqlashini kuting.
        </p>
      )}
      <button
        type="submit"
        disabled={pending || disabled}
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending ? "Yuborilmoqda..." : "Yuborish"}
      </button>
    </form>
  );
}
