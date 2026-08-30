"use client";

import { useState, useTransition } from "react";
import { checkinAction } from "@/app/actions/checkin";

export function CheckinButton({ token }: { token: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await checkinAction(token);
            if (result.error) {
              setMessage(result.error);
            } else if (result.alreadyCheckedIn) {
              setMessage("Siz bugun allaqachon check-in qilgansiz.");
            } else {
              setMessage("Check-in muvaffaqiyatli qayd etildi!");
            }
          })
        }
        className="w-full rounded-md bg-neutral-900 px-4 py-3 text-base font-medium text-white disabled:opacity-50"
      >
        {pending ? "Yuborilmoqda..." : "Check-in"}
      </button>
      {message && <p className="text-sm text-neutral-700">{message}</p>}
    </div>
  );
}
