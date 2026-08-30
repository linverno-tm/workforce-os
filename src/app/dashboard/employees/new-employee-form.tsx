"use client";

import { useActionState, useRef, useEffect } from "react";
import { createEmployeeAction, type FormState } from "@/app/actions/employees";

const initialState: FormState = {};

export function NewEmployeeForm() {
  const [state, formAction, pending] = useActionState(
    createEmployeeAction,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="grid grid-cols-1 gap-3 rounded-lg border border-neutral-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">
          Ism-familiya
        </label>
        <input
          name="fullName"
          required
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">
          Ish boshlagan sana
        </label>
        <input
          type="date"
          name="startDate"
          required
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-neutral-600">
          Fiksa oylik (so&apos;m)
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
          Oylik savdo rejasi (so&apos;m)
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
          Bonus stavkasi (rejadan oshgan har so&apos;m uchun)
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
      <div className="flex items-end">
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {pending ? "Qo'shilmoqda..." : "Xodim qo'shish"}
        </button>
      </div>
      {state.error && (
        <p className="col-span-full text-sm text-red-600">{state.error}</p>
      )}
    </form>
  );
}
