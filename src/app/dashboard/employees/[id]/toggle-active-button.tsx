"use client";

import { useTransition } from "react";
import { toggleEmployeeActiveAction } from "@/app/actions/employees";

export function ToggleActiveButton({
  employeeId,
  isActive,
}: {
  employeeId: string;
  isActive: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(() => toggleEmployeeActiveAction(employeeId, !isActive))
      }
      className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium hover:bg-neutral-100 disabled:opacity-50"
    >
      {isActive ? "Faolsizlantirish" : "Faollashtirish"}
    </button>
  );
}
