// import api from './client';

// export const register = (data) => api.post('/auth/register', data).then(res => res.data);
// export const login = (data) => api.post('/auth/login', data).then(r=>r.data)
// export const me = () => api.get('/auth/me').then(r=>r.data)
// export const logout = () => api.post('/auth/logout').then(r=>r.data)


// src/api/auth.js
import api from './client';
import { setAccessToken } from './token';

export const register = (data) => api.post('/auth/register', data).then(res => res.data);

// On login, server returns user in body and access token either in header (X-Access-Token)
// or in body { accessToken }. Capture and store it.
export const login = async (data) => {
  const res = await api.post('/auth/login', data);
  const headerToken = res.headers?.['x-access-token'];
  const bodyToken = res.data?.accessToken;
  const token = headerToken || bodyToken;

  console.log('Login tokens:', { headerToken, res });

  if (token) setAccessToken(token);
  return res.data; // user payload (keep existing behavior)
};

export const me = () => api.get('/auth/me').then(r => r.data);

// On logout, clear the access token (refresh cookie is cleared server-side)
export const logout = async () => {
  await api.post('/auth/logout');
  setAccessToken(null);
};
