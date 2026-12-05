"use client";

import { useEffect, useRef, useState } from "react";
import { FaRegEye } from "react-icons/fa";

const SESSION_KEY = "aisp_visit_counted";

async function loadCount(): Promise<number | null> {
  const alreadyCounted = sessionStorage.getItem(SESSION_KEY) === "1";
  if (!alreadyCounted) sessionStorage.setItem(SESSION_KEY, "1");

  const { visitorStatsService } = await import("@/services/visitorStatsService");
  return alreadyCounted
    ? visitorStatsService.getCount()
    : visitorStatsService.incrementCount();
}

export default function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null);
  const request = useRef<Promise<number | null> | null>(null);

  useEffect(() => {
    let active = true;

    // Reuse the pending result when Strict Mode reruns this effect.
    request.current ??= loadCount().catch(() => null);
    void request.current.then((value) => {
      if (active && value !== null && Number.isSafeInteger(value) && value >= 0) {
        setCount(value);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  if (count === null) return null;

  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5 md:col-start-2">
      <FaRegEye aria-hidden="true" />
      <span>Visitors: {count.toLocaleString("en-IN")}</span>
    </span>
  );
}
