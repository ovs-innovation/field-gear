export function getServerApiBase(): string {
  return (
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"
  );
}

export function getClientApiBase(): string {
  if (typeof window !== "undefined") {
    if (process.env.NEXT_PUBLIC_API_URL) {
      return process.env.NEXT_PUBLIC_API_URL.replace(
        "localhost",
        window.location.hostname
      ).replace(/\/$/, "");
    }
    if (
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1"
    ) {
      return `http://${window.location.hostname}:5000`;
    }
    // Use Next.js same-origin /api rewrite in deployed environments
    return "";
  }
  return getServerApiBase();
}

export function apiUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${getClientApiBase()}${clean}`;
}

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("/api/")) {
    return apiUrl(url);
  }
  return url;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("fg_customer_token");
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }
  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: "include",
  });
}

export async function serverApiGet<T>(path: string): Promise<T> {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const res = await fetch(`${getServerApiBase()}${clean}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Backend request failed: ${clean} (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function safeServerApiGet<T>(path: string, fallback: T): Promise<T> {
  try {
    return await serverApiGet<T>(path);
  } catch {
    return fallback;
  }
}
