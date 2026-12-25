import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
// Ensure baseURL ends with a slash to properly join with relative paths
const normalizedBaseURL = API_BASE_URL.endsWith('/') ? API_BASE_URL : `${API_BASE_URL}/`;

const api = axios.create({
    baseURL: normalizedBaseURL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Interceptor para agregar el token automáticamente
api.interceptors.request.use(
    (config) => {
        // Strip leading slash from URL if it exists, to ensure it's relative to baseURL
        if (config.url?.startsWith('/')) {
            config.url = config.url.substring(1);
        }

        if (typeof window !== "undefined") {
            const token = localStorage.getItem("token");
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }

            // Tenant detection from localStorage
            let tenantSlug = localStorage.getItem("tenant-slug");
            
            if (tenantSlug) {
                config.headers["x-tenant-domain"] = tenantSlug;
            }
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

let isRedirectingToLogin = false;

// Interceptor de respuesta para gestionar expiración de sesión (401)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && typeof window !== "undefined") {
            const isLoginRoute = window.location.pathname.includes('/login');
            if (!isLoginRoute && !isRedirectingToLogin) {
                isRedirectingToLogin = true;
                console.warn("[API] Sesión expirada o no autorizada (401). Redirigiendo a /login...");
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.replace("/backoffice-soulday/login");
            }
        }
        return Promise.reject(error);
    }
);

export default api;
