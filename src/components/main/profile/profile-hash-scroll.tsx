"use client";

import { useEffect } from "react";

export default function ProfileHashScroll() {
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    if (window.location.hash !== "#account-settings") {
      return;
    }
    const el = document.getElementById("account-settings");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return null;
}