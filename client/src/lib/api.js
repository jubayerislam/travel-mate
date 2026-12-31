export class ApiError extends Error {
  constructor(status, message, details) { super(message); this.status = status; this.details = details ?? {}; }
}
export async function request(path, { method = 'GET', body } = {}) {
  const isForm = body instanceof FormData;
  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined, body: isForm ? body : body && JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again');
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, json?.error?.message ?? 'Something went wrong. Please try again', json?.error?.details);
  return json;
}
export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
export const query = (params) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null && v !== false));
  return q.size ? `?${q}` : '';
};
// Shows the API's field messages under the matching inputs.
export function applyErrors(err, setError) {
  for (const [name, message] of Object.entries(err.details ?? {})) setError(name, { message });
}
