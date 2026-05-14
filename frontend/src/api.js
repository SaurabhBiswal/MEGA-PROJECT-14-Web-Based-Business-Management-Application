const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Auth
  login:  (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  signup: (body) => request('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),

  // Users
  getUsers:       (params = '') => request(`/users${params}`),
  getUser:        (id)          => request(`/users/${id}`),
  createUser:     (body)        => request('/users', { method: 'POST', body: JSON.stringify(body) }),
  updateUser:     (id, body)    => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteUser:     (id)          => request(`/users/${id}`, { method: 'DELETE' }),

  // Submissions
  getSubmissions:    (params = '') => request(`/submissions${params}`),
  createSubmission:  (body)        => request('/submissions', { method: 'POST', body: JSON.stringify(body) }),
  updateSubmission:  (id, body)    => request(`/submissions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteSubmission:  (id)          => request(`/submissions/${id}`, { method: 'DELETE' }),

  // Records
  getRecords:    (params = '') => request(`/records${params}`),
  createRecord:  (body)        => request('/records', { method: 'POST', body: JSON.stringify(body) }),
  updateRecord:  (id, body)    => request(`/records/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteRecord:  (id)          => request(`/records/${id}`, { method: 'DELETE' }),

  // Health
  health: () => request('/health'),
};
