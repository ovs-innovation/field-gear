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
    const publicSite = process.env.NEXT_PUBLIC_FRONTEND_URL;
    if (publicSite) {
      const normalized =
        typeof window !== "undefined"
          ? publicSite.replace("localhost", window.location.hostname)
          : publicSite;
      return `${normalized.replace(/\/$/, "")}${url}`;
    }
    if (typeof window !== "undefined") {
      if (
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
      ) {
        return `http://${window.location.hostname}:3000${url}`;
      }
      return url;
    }
    return `http://localhost:3000${url}`;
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
