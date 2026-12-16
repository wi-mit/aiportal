"use client";

import { useEffect, useState } from "react";

/** True after the component has mounted (safe gate for localStorage-driven UI). */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return hydrated;
}