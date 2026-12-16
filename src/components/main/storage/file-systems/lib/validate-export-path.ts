export function normalizeExportPath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed.startsWith("/")) {
    return trimmed;
  }
  const parts = trimmed.split("/").filter(Boolean);
  const safe: string[] = [];
  for (const part of parts) {
    if (part === "." || part === "..") {
      return "";
    }
    safe.push(part);
  }
  return safe.length ? `/${safe.join("/")}` : "/";
}

export function isExportPathValid(path: string): boolean {
  const normalized = normalizeExportPath(path);
  if (!normalized || !path.startsWith("/")) {
    return false;
  }
  if (path !== "/" && path.endsWith("/")) {
    return false;
  }
  if (path.includes("..") || path.includes("./")) {
    return false;
  }
  return path.length <= 256;
}