const BASE_URL = "http://localhost:3000/api";

// Shared helper: every request goes through here
async function request(path, { token, ...options } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: token }),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// ---------- Users ----------
export const registerUser = (body) =>
  request("/users/register", { method: "POST", body: JSON.stringify(body) });

export const loginUser = (body) =>
  request("/users/login", { method: "POST", body: JSON.stringify(body) });

// ---------- Tasks ----------
export const getTasks = (token) => request("/tasks", { token });

export const createTask = (token, task) =>
  request("/tasks", { token, method: "POST", body: JSON.stringify(task) });

export const updateTask = (token, id, changes) =>
  request(`/tasks/${id}`, { token, method: "PUT", body: JSON.stringify(changes) });

export const deleteTask = (token, id) =>
  request(`/tasks/${id}`, { token, method: "DELETE" });

export const updateTaskStatus = (token, id, status) =>
  request(`/tasks/${id}/status`, { token, method: "PATCH", body: JSON.stringify({ status }) });