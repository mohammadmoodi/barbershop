const API = {
  async request(path, options = {}) {
    const token = localStorage.getItem('token');
    const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(path, { ...options, headers });
    let body = null;
    const text = await res.text();
    try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    if (!res.ok) {
      const error = (body && body.error) || res.statusText;
      throw new Error(error);
    }
    return body;
  },
  login(identifier, password) { return this.request('/api/auth/login', { method: 'POST', body: JSON.stringify({ identifier, password }) }); },
  register(payload) { return this.request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }); },
  me() { return this.request('/api/auth/me'); },
  barbers() { return this.request('/api/barbers'); },
  availability(params) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/availability?${q}`);
  },
  createAppointment(payload) { return this.request('/api/appointments', { method: 'POST', body: JSON.stringify(payload) }); },
  myAppointments() { return this.request('/api/appointments'); }
};

function toast(message) {
  alert(message);
}
