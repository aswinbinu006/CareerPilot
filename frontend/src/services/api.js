/**
 * Centralized API Service for CareerPilot
 * Integrates directly with the FastAPI backend (http://localhost:8000).
 * Handles authentication tokens, timeouts, network error states, and structured JSON parsing.
 */

const rawBaseUrl = (import.meta.env?.DEV ? import.meta.env?.VITE_DEV_API_BASE_URL
  : import.meta.env?.VITE_API_BASE_URL) || '/api';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

const SESSION = 'careerpilot_session_v2';
let user = null;
let pendingMinorProfile = null;
let version = 0;
let lastPing = 0;

function clearPrivateData(keepSession = false) {
  pendingMinorProfile = null;
  for (const area of ['localStorage', 'sessionStorage']) {
    try {
      const store = window[area];
      for (let i = store.length - 1; i >= 0; i--) {
        const key = store.key(i);
        if (key === SESSION && keepSession && area === 'sessionStorage') continue;
        if (/^(careerpilot_(session_v2|token|user|last_active|active_profile|report|assessment_draft|completed_sessions|latest_session_id)(_|$)|report_(CP-|[a-f0-9]{8}-))/.test(key)) {
          store.removeItem(key);
        }
      }
    } catch { /* Storage may be unavailable. */ }
  }
}

function session() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(SESSION));
    const idle = Date.now() - saved?.active;
    if (saved?.token && idle >= 0 && idle < 3600000 && saved.expires > Date.now()) return saved;
  } catch {}
  return null;
}

function revoke(token) {
  if (!token) return;
  return fetch(API_BASE_URL + '/auth/logout', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token }, keepalive: true, cache: 'no-store',
  }).catch(() => null);
}

function reset(expired = false) {
  version++;
  user = null;
  lastPing = 0;
  clearPrivateData();
  window.dispatchEvent(new Event('careerpilot_auth_changed'));
  if (expired) window.dispatchEvent(new Event('careerpilot_expired'));
}

async function authenticate(endpoint, body) {
  const result = await request(endpoint, { method: 'POST', body: JSON.stringify(body) });
  const previous = session();
  if (previous) revoke(previous.token);
  clearPrivateData();
  version++;
  user = null;
  const now = Date.now();
  try {
    sessionStorage.setItem(SESSION, JSON.stringify({
      token: result.token, active: now, expires: now + 86400000,
    }));
  } catch {
    revoke(result.token);
    throw new Error('Allow tab storage to sign in.');
  }
  lastPing = now;
  user = result.user;
  window.dispatchEvent(new Event('careerpilot_auth_changed'));
  return user;
}

async function request(endpoint, options = {}, timeoutMs = 90000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const start = version;
  const publicCall = ['/auth/login', '/auth/signup', '/health', '/v2/demo', '/v2/directions', '/auth/reset/request',
    '/auth/reset/confirm', '/auth/verify/confirm', '/guardian/check', '/guardian/withdraw'].includes(endpoint);
  const token = publicCall ? null : session()?.token;
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      cache: 'no-store',
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const contentType = response.headers.get('content-type');
    let data;
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (start !== version && endpoint !== '/health') {
      if (publicCall && data?.token) revoke(data.token);
      throw new ApiError('Session changed.', 409);
    }
    if (token && token !== session()?.token) {
      reset(true);
      throw new ApiError('Session expired.', 401);
    }
    if (!response.ok) {
      if (response.status === 401 && token) reset(true);
      if (response.status >= 500) {
        window.dispatchEvent(new CustomEvent('careerpilot_backend_status', {
          detail: { isDown: true, status: response.status, message: 'Server unavailable' }
        }));
      }
      const errorMsg = (typeof data === 'object' && data?.detail)
        ? data.detail
        : `Request failed with status ${response.status}`;
      throw new ApiError(errorMsg, response.status, data);
    }

    // Response succeeded - notify listeners that backend is reachable
    window.dispatchEvent(new CustomEvent('careerpilot_backend_status', {
      detail: { isDown: false, status: response.status }
    }));

    return data;
  } catch (err) {
    clearTimeout(timeoutId);

    // Notify listeners if connection failed, timed out, or returned 5xx
    if (err.name === 'AbortError' || !(err instanceof ApiError) || err.status === 0 || (err.status >= 500 && err.status <= 599)) {
      window.dispatchEvent(new CustomEvent('careerpilot_backend_status', {
        detail: { isDown: true, error: err.message, status: err.status || 0 }
      }));
    }

    if (err.name === 'AbortError') {
      throw new ApiError('The request timed out. The AI guidance pipeline is deliberating deeply, please retry.', 408);
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(
      'Unable to connect to the CareerPilot advisory server. Please check your network connection or verify the backend service is active.',
      0,
      err.message
    );
  }
}

let healthInFlight = null;
let directionsInFlight = null;

export const api = {
  isAuthenticated: () => Boolean(user && session()),
  getCurrentUser: () => session() ? user : null,
  stageMinorProfile: data => { pendingMinorProfile = data; },
  takeMinorProfile: () => {
    const profile = pendingMinorProfile;
    pendingMinorProfile = null;
    return profile;
  },
  sessionVersion: () => version,

  // System Health (deduplicated to prevent StrictMode/concurrent duplicate requests)
  checkHealth: async (timeoutMs = 6000) => {
    if (healthInFlight) return healthInFlight;
    healthInFlight = (async () => {
      try {
        const res = await request('/health', { method: 'GET' }, timeoutMs);
        const isHealthy = res && (res.status === 'healthy' || res.status === 'ok');
        window.dispatchEvent(new CustomEvent('careerpilot_backend_status', {
          detail: { isDown: !isHealthy, data: res }
        }));
        return { status: isHealthy ? 'healthy' : 'offline', data: res };
      } catch (err) {
        window.dispatchEvent(new CustomEvent('careerpilot_backend_status', {
          detail: { isDown: true, error: err.message, status: err.status || 0 }
        }));
        return { status: 'offline', error: err.message, statusCode: err.status || 0 };
      } finally {
        healthInFlight = null;
      }
    })();
    return healthInFlight;
  },

  signup: data => authenticate('/auth/signup', data),
  guardian: (action, token) => request('/guardian/' + action, {
    method: 'POST', credentials: 'omit', body: JSON.stringify({ token })
  }, 10000),
  login: data => authenticate('/auth/login', data),
  verification: () => request('/auth/verification', {}, 10000),
  demo: () => request('/v2/demo', {}, 10000),
  directions: () => {
    if (directionsInFlight) return directionsInFlight;
    directionsInFlight = request('/v2/directions', { credentials: 'omit' }, 10000).finally(() => {
      directionsInFlight = null;
    });
    return directionsInFlight;
  },
  deleteReport: async id => {
    const result = await request('/v2/reports/' + encodeURIComponent(id), { method: 'DELETE' }, 10000);
    if (result?.status !== 'deleted') throw new ApiError('Deletion unconfirmed.', 502);
    return result;
  },
  getAlerts: () => request('/v2/alerts', {}, 10000),
  saveAlerts: prefs => request('/v2/alerts', { method: 'POST', body: JSON.stringify(prefs) }, 10000),
  accountLink: async (kind, payload) => {
    const action = payload.token ? 'confirm' : 'request';
    const result = await request('/auth/' + kind + '/' + action, {
      method: 'POST', body: JSON.stringify(payload),
    }, 15000);
    if (result?.status !== (action === 'request' ? 'accepted' : 'completed')) {
      throw new ApiError('Could not confirm your request.', 502);
    }
    if (kind === 'reset' && action === 'confirm') reset();
  },
  changePassword: async (password, newPassword) => {
    const result = await request('/auth/password', {
      method: 'POST', body: JSON.stringify({ password, new_password: newPassword }),
    }, 30000);
    if (result?.status !== 'password_changed') throw new ApiError('Change unconfirmed.', 502);
    reset();
  },
  deleteAccount: async (password, confirmation) => {
    const result = await request('/auth/delete', {
      method: 'POST', body: JSON.stringify({ password, confirmation }),
    }, 30000);
    if (result?.status !== 'deleted') throw new ApiError('Deletion unconfirmed.', 502);
    reset();
  },
  exportAccount: async () => {
    const data = await request('/auth/export', { cache: 'no-store' }, 30000);
    if (!data?.profile?.email || !Array.isArray(data.reports) || !Array.isArray(data.mentor_history)) {
      throw new ApiError('Incomplete export.', 502);
    }
    return data;
  },
  getProfile: async () => {
    const profile = await request('/auth/profile', { cache: 'no-store' }, 10000);
    if (typeof profile?.name !== 'string' || typeof profile.email !== 'string' ||
        profile.academic === undefined) throw new ApiError('Invalid profile response.', 502);
    return profile;
  },
  saveProfile: async ({ board, stream, marks }) => {
    const result = await request('/auth/profile', {
      method: 'POST', body: JSON.stringify({ board, stream, marks }),
    }, 10000);
    const saved = result?.academic;
    if (!saved || saved.board !== board || saved.stream !== stream || saved.marks !== marks) {
      throw new ApiError('Profile update was not confirmed.', 502);
    }
    return saved;
  },

  logout: () => {
    const token = session()?.token;
    reset();
    return revoke(token);
  },

  restoreSession: async () => {
    clearPrivateData(true);
    if (!session()) return clearPrivateData();
    const start = version;
    try {
      const result = await request('/auth/validate', {}, 10000);
      if (start === version && result.valid) user = result.user;
    } catch {
      if (start === version) reset();
    }
  },

  checkSession: (validate = false) => {
    if (!user) return;
    if (!session()) return reset(true);
    if (validate) request('/auth/validate', {}, 5000).catch(() => {});
  },

  recordActivity: () => {
    if (!user) return;
    const saved = session();
    if (!saved) return reset(true);
    const now = Date.now();
    if (now - saved.active < 1000) return;
    saved.active = now;
    sessionStorage.setItem(SESSION, JSON.stringify(saved));
    if (now - lastPing >= 60000) {
      lastPing = now;
      request('/auth/activity', { method: 'POST' }, 5000).catch(() => {});
    }
  },

  // Assessment & Report
  startAssessment: (studentProfile) =>
    request('/v2/assessments', {
      method: 'POST',
      body: JSON.stringify(studentProfile),
    }, 120000), // 120s timeout for full multi-agent deliberation

  // Never bypass server authorization with a locally cached report.
  getReport: (sessionId) =>
    request(`/report/${encodeURIComponent(sessionId)}?format=json`, { cache: 'no-store' }),

  getRecentSessions: () => request('/report', { cache: 'no-store' }, 8000),

  getUserSessions: async () => {
    const result = await api.getRecentSessions();
    return result.recent_sessions;
  },

  // Career Mentor AI
  compareScenario: data => request('/v2/scenario', { method: 'POST', body: JSON.stringify(data) }),
  saveProgress: (id, completed) => request('/v2/progress/' + encodeURIComponent(id), {
    method: 'POST', body: JSON.stringify({ completed }),
  }),
  sendMentorMessage: (message, sessionId = null, userEmail = null, remember = false) =>
    request('/mentor/chat', {
      method: 'POST',
      body: JSON.stringify({
        message,
        session_id: sessionId,
        remember,
      }),
    }, 60000),

  getMentorHistory: async (sessionId = null, userEmail = null) => {
    try {
      const params = new URLSearchParams();
      if (sessionId) params.append('session_id', sessionId);
      return await request(`/mentor/history?${params.toString()}`, { method: 'GET' }, 10000);
    } catch (err) {
      return { history: [] };
    }
  },

  clearMentorHistory: async (sessionId) => {
    if (!sessionId) throw new ApiError('Choose a report first.', 400);
    const result = await request('/mentor/history?' + new URLSearchParams({ session_id: sessionId }),
      { method: 'DELETE' }, 10000);
    if (result?.status !== 'cleared') throw new ApiError('Deletion unconfirmed.', 502);
    return result;
  },

  getMentorStarters: async (sessionId = null, userEmail = null) => {
    try {
      const params = new URLSearchParams();
      if (sessionId) params.append('session_id', sessionId);
      return await request(`/mentor/starters?${params.toString()}`, { method: 'GET' }, 10000);
    } catch (err) {
      return { starters: [] };
    }
  },
};

export { ApiError };
