// Shared API helper (Fetch API + async/await)
export const CATEGORIES = ['Bags', 'Electronics', 'Accessories', 'Documents', 'Keys', 'Clothing', 'Books', 'Other'];

export const getToken = () => localStorage.getItem('token');
export const getUser = () => {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
};
export function saveSession({ token, user }) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}
export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;

  let payload;
  if (body instanceof FormData) {
    payload = body; // browser sets the multipart header
  } else if (body) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch('/api' + path, { method, headers, body: payload });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && token && !path.startsWith('/auth/login')) {
    clearSession();
    location.href = 'login.html';
    throw new Error('Session expired. Please log in again.');
  }
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
