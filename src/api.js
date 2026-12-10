import axios from 'axios';
import { useEffect, useState } from 'react';

export const sessionKey = 'hostel-session';
const defaultApiUrl = import.meta.env.PROD
  ? 'https://hotel-room-booking-backend-gmd5.onrender.com/api'
  : 'http://localhost:5001/api';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultApiUrl,
  timeout: 12000
});

export function readSession() {
  try {
    const data = JSON.parse(localStorage.getItem(sessionKey));
    return data?.token && data?.user ? data : null;
  } catch {
    return null;
  }
}

api.interceptors.request.use(config => {
  const session = readSession();
  if (session) config.headers.Authorization = 'Bearer ' + session.token;
  return config;
});

api.interceptors.response.use(response => response, error => {
  const token = readSession()?.token;
  if (token && error.response?.status === 401 &&
      error.config?.url !== '/auth/login' &&
      error.config?.headers?.Authorization === 'Bearer ' + token) {
    localStorage.removeItem(sessionKey);
    window.dispatchEvent(new Event('session-expired'));
  }
  return Promise.reject(error);
});

export function errorMessage(error) {
  return error.response?.data?.message || 'Could not reach the server. Try again.';
}

export function useApi(path) {
  const [result, setResult] = useState({ data: null, error: '', loading: true });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setResult({ data: null, error: '', loading: true });
    api.get(path, { signal: controller.signal }).then(response => {
      setResult({ data: response.data, error: '', loading: false });
    }).catch(error => {
      if (!controller.signal.aborted) {
        setResult({ data: null, error: errorMessage(error), loading: false });
      }
    });
    return () => controller.abort();
  }, [path, revision]);
  return { ...result, reload: () => setRevision(value => value + 1) };
}
