"use client";

import { useTransition } from "react";
import { reviewSalesPeriodAction } from "@/app/actions/sales";

export function SalesReviewButtons({ salesPeriodId }: { salesPeriodId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(() => reviewSalesPeriodAction(salesPeriodId, "approved"))
        }
        className="rounded-md bg-green-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
      >
        Tasdiqlash
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(() => reviewSalesPeriodAction(salesPeriodId, "rejected"))
        }
        className="rounded-md bg-red-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
      >
        Rad etish
      </button>
    </div>
  );
}
