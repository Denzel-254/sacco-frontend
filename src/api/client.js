const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1"

const TOKEN_KEY = "sacco_access_token"
const REFRESH_KEY = "sacco_refresh_token"

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY)

export function setTokens({ access_token, refresh_token }) {
  if (access_token) localStorage.setItem(TOKEN_KEY, access_token)
  if (refresh_token) localStorage.setItem(REFRESH_KEY, refresh_token)
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

async function rawFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  })

  let body = null
  try {
    body = await res.json()
  } catch {
    body = null
  }

  if (!res.ok) {
    const message =
      (body && (body.detail || body.message)) ||
      `Request failed with status ${res.status}`
    const error = new Error(typeof message === "string" ? message : JSON.stringify(message))
    error.status = res.status
    error.body = body
    throw error
  }
  return body
}

export async function apiFetch(path, options = {}) {
  const token = getToken()
  const headers = { ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`

  try {
    return await rawFetch(path, { ...options, headers })
  } catch (err) {
    if (err.status !== 401) throw err

    // Attempt refresh once
    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      clearTokens()
      throw err
    }

    try {
      const refreshed = await rawFetch("/auth/refresh", {
        method: "POST",
        body: JSON.stringify({ refresh_token: refreshToken }),
      })
      setTokens(refreshed)
      headers.Authorization = `Bearer ${refreshed.access_token}`
      return await rawFetch(path, { ...options, headers })
    } catch {
      clearTokens()
      throw err
    }
  }
}

export const api = {
  get: (path) => apiFetch(path),
  post: (path, body) =>
    apiFetch(path, { method: "POST", body: JSON.stringify(body) }),
  patch: (path, body) =>
    apiFetch(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: (path) => apiFetch(path, { method: "DELETE" }),
}
