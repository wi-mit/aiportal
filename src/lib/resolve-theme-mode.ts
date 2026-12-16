export type ThemeMode = "light" | "dark" | "auto";
export type ResolvedTheme = "light" | "dark";

export function resolveThemeFromMode(
  mode: ThemeMode,
  prefersDark: boolean,
): ResolvedTheme {
  if (mode === "auto") {
    return prefersDark ? "dark" : "light";
  }
  return mode;
}

export function readStoredThemeMode(): ThemeMode {
  if (typeof localStorage === "undefined") {
    return "light";
  }

  const savedMode = localStorage.getItem("theme-mode") as ThemeMode | null;
  const legacySavedTheme = localStorage.getItem("theme") as ThemeMode | null;

  return savedMode || legacySavedTheme || "light";
}

export function applyThemeToDocument(theme: ResolvedTheme): void {
  const root = document.documentElement;

  if (theme === "dark") {
    root.classList.add("dark");
    root.setAttribute("data-color-scheme", "dark");
  } else {
    root.classList.remove("dark");
    root.setAttribute("data-color-scheme", "light");
  }
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}