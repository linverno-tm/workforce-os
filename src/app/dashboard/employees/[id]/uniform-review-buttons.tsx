"use client";

import { useTransition } from "react";
import { reviewUniformAction } from "@/app/actions/attendance";

export function UniformReviewButtons({ attendanceId }: { attendanceId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => reviewUniformAction(attendanceId, true))}
        className="rounded-md bg-green-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
      >
        Tasdiqlayman
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => reviewUniformAction(attendanceId, false))}
        className="rounded-md bg-red-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
      >
        Tasdiqlamayman
      </button>
    </div>
  );
}
