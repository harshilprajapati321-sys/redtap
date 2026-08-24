export const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:9090"
).replace(/\/$/, "");

export async function api(path, options = {}) {
  const token = localStorage.getItem("redtape_token");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${cleanPath}`, { ...options, headers });
  } catch {
    throw new Error("Unable to connect to server. Please start the backend.");
  }

  let data = {};
  try {
    data = await res.json();
  } catch {}
  if (!res.ok)
    throw new Error(data.message || data.error || "Something went wrong");
  return data;
}
