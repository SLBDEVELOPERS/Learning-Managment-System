// import axios from 'axios';

// const client = axios.create({
//   baseURL: 'http://localhost:8080/api',
//   withCredentials: true,  
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// export default client;

// src/api/client.js
import axios from 'axios';
import { getAccessToken, setAccessToken } from './token';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  withCredentials: true, // keep this: sends refresh cookie on /auth/refresh
  headers: { 'Content-Type': 'application/json' },
});

// ---- Attach Authorization on each request
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ---- Handle 401 by calling /auth/refresh then retrying once
let isRefreshing = false;
let pending = [];

const processQueue = (err, newToken) => {
  pending.forEach(({ resolve, reject, originalRequest }) => {
    if (err) reject(err);
    else {
      if (newToken) originalRequest.headers.Authorization = `Bearer ${newToken}`;
      resolve(api(originalRequest));
    }
  });
  pending = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    // Already retried? bail.
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }
    originalRequest._retry = true;

    // Queue requests while a refresh is in flight
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pending.push({ resolve, reject, originalRequest });
      });
    }

    isRefreshing = true;
    try {
      // refresh endpoint returns { accessToken }
      const refreshRes = await axios.post(
        'http://localhost:8080/api/auth/refresh',
        {},
        { withCredentials: true } // send HttpOnly refresh cookie
      );

      const newAccess = refreshRes.data?.accessToken;
      if (!newAccess) throw new Error('No access token from refresh');

      setAccessToken(newAccess);
      processQueue(null, newAccess);
      // retry original
      originalRequest.headers.Authorization = `Bearer ${newAccess}`;
      return api(originalRequest);
    } catch (err) {
      processQueue(err);
      setAccessToken(null);
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
