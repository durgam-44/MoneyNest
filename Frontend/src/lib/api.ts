/** Same-origin API proxy; sessions are secured in HttpOnly cookies. */
export const API_BASE_URL = "/backend/api/v1";

export type ApiOptions = Omit<RequestInit, "body"> & { body?: unknown };

function errorMessage(detail: unknown, fallback: string): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const messages = detail.slice(0, 3).map((value: {msg?: string; loc?: unknown[]}) => {
      const field = Array.isArray(value.loc) ? String(value.loc[value.loc.length - 1] || "") : "";
      return `${field ? `${field}: ` : ""}${value.msg || "Invalid value"}`;
    });
    return messages.join("; ");
  }
  return fallback;
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new Error("Can't connect to MoneyNest. Check that the backend is running.");
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = errorMessage(result.detail || result.message, `Request failed (${response.status}).`);
    if (response.status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new Event("moneynest-session-expired"));
    }
    throw new Error(message);
  }
  return result as T;
}
