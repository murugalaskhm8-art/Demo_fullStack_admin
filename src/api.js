// All calls to the backend go through this one helper (admin app).
// "/api/..." is forwarded to http://localhost:5000 by the Vite proxy (see vite.config.js).

const TOKEN_KEY = "adminToken";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* storage blocked: user will simply have to sign in again */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

// Returns the JSON reply, or throws an Error with a readable message.
// If the server sent field errors, they are available as error.fieldErrors.
export async function api(path, { method = "GET", body, token } = {}) {
  let res;
  try {
    res = await fetch(`/api/admin${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    /* reply was not JSON */
  }

  if (!res.ok) {
    const error = new Error(data.message || "Something went wrong. Please try again.");
    error.status = res.status;
    error.fieldErrors = data.errors || {};
    throw error;
  }
  return data;
}
