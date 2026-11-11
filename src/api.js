// Talks to the Velvet server directly (see src/config.js), never through the website.
import { SERVER_URL } from './config';

const BASE = (process.env.EXPO_PUBLIC_API_URL || SERVER_URL).replace(/\/$/, '');

let token = null;
let onUnauthorized = null;
export const setToken = (t) => { token = t; };
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export class ApiError extends Error {
  constructor(status, detail) {
    super(typeof detail === 'string' ? detail : (detail && detail.code) || `HTTP ${status}`);
    this.status = status;
    this.detail = detail;
  }
  get isLimit() { return this.status === 429 && this.detail && this.detail.code === 'limit'; }
  get isBlocked() { return this.status === 400 && this.detail && this.detail.code === 'blocked'; }
}

export async function api(path, { method = 'GET', body, params, retry = true } = {}) {
  const qs = params
    ? '?' + Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')
    : '';
  let res;
  try {
    res = await fetch(`${BASE}/api${path}${qs}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'network');
  }
  const type = res.headers.get('content-type') || '';
  const data = type.includes('application/json') ? await res.json().catch(() => null) : null;
  if (res.status === 401 && retry && onUnauthorized) {
    await onUnauthorized();
    return api(path, { method, body, params, retry: false });
  }
  if (!res.ok) throw new ApiError(res.status, data && data.detail);
  if (!type.includes('application/json')) throw new ApiError(502, 'not_json');
  return data;
}
