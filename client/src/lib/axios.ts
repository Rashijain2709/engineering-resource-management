import axios from 'axios';

const instance = axios.create({
  // Same address as the app by default. Set this only if the API is hosted elsewhere.
  baseURL: process.env.REACT_APP_API_URL || '/api',
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.startsWith('/auth/login');
    if (error.response?.status === 401 && !isLogin) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/** The server's own message when there is one. */
export const errorMessage = (err: any, fallback: string): string =>
  err?.response?.data?.message || fallback;

export default instance;
