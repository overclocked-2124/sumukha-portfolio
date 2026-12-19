"use client";

import { useEffect, useState } from "react";

export function LiveIstClock({ location }: { location: string }) {
  const [istTime, setIstTime] = useState<string | null>(null);

  useEffect(() => {
    const formatIst = () => {
      try {
        return new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
      } catch {
        return null;
      }
    };

    const updateTime = () => {
      setIstTime(formatIst());
    };

    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--color-muted)]">
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 rounded-full bg-[var(--color-ink)]/55 shrink-0"
      />
      <span>
        {location} · {istTime ? `${istTime} IST` : "IST (UTC+5:30)"}
      </span>
    </div>
  );
}
