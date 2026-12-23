const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, value);
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server backend');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const pesan = payload?.error?.message || `Permintaan gagal (HTTP ${response.status})`;
    const error = new Error(pesan);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

export function getHealth() {
  return request('/health');
}

export function getAttendance(params) {
  return request(`/attendance${buildQuery(params)}`);
}

export function getEmployees(params) {
  return request(`/employees${buildQuery(params)}`);
}

export function createEmployee(data) {
  return request('/employees', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateEmployee(employeeId, data) {
  return request(`/employees/${encodeURIComponent(employeeId)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function deleteEmployee(employeeId) {
  return request(`/employees/${encodeURIComponent(employeeId)}`, {
    method: 'DELETE',
  });
}

export function getAuditLogs(params) {
  return request(`/audit-logs${buildQuery(params)}`);
}
