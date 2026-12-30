import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://souldaykids.com/api-backoffice';

const getItem = async (key: string): Promise<string | null> => {
  if (Platform.OS === 'web') {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  }
  return SecureStore.getItemAsync(key);
};

const delItem = async (key: string): Promise<void> => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.localStorage.removeItem(key);
    return;
  }
  return SecureStore.deleteItemAsync(key);
};

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

// Rutas que NO requieren x-tenant-domain (autenticación global)
const PUBLIC_PATHS = ['/auth/login', '/auth/register', '/auth/tenant'];

api.interceptors.request.use(
  async (config) => {
    const token = await getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const url = config.url ?? '';
    const isPublicPath = PUBLIC_PATHS.some((p) => url.includes(p));

    if (!isPublicPath) {
      const tenantSlug = await getItem('tenantSlug');
      if (tenantSlug) {
        config.headers['x-tenant-domain'] = tenantSlug;
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      const headers = error.config?.headers ?? {};
      const authHeader = headers.Authorization || headers.authorization || '';
      if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
        await Promise.all([
          delItem('token').catch(() => {}),
          delItem('user').catch(() => {}),
          delItem('tenantSlug').catch(() => {}),
          delItem('tenantInfo').catch(() => {}),
        ]);
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          window.location.reload();
        }
      }
    }

    if (__DEV__) {
      console.error(
        '[API Error]',
        error?.response?.status,
        error?.config?.url,
        error?.response?.data,
      );
    }
    return Promise.reject(error);
  },
);

export default api;
