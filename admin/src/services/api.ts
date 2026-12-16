export function getClientApiBase(): string {
  if (typeof window !== "undefined") {
    if (process.env.NEXT_PUBLIC_API_URL) {
      return process.env.NEXT_PUBLIC_API_URL.replace(
        "localhost",
        window.location.hostname
      );
    }
    return `http://${window.location.hostname}:5000`;
  }
  return (
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"
  );
}

export function adminApiUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${getClientApiBase()}${clean}`;
}

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("/media/")) {
    if (typeof window !== "undefined") {
      const base =
        process.env.NEXT_PUBLIC_FRONTEND_URL ||
        `http://${window.location.hostname}:3000`;
      return `${base.replace("localhost", window.location.hostname)}${url}`;
    }
    return `${process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000"}${url}`;
  }
  if (url.startsWith("/api/")) {
    return adminApiUrl(url);
  }
  return url;
}

export async function adminFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("fg_admin_token");
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }
  return fetch(adminApiUrl(path), {
    ...init,
    headers,
    credentials: "include",
  });
}
