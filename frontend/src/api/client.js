import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api",
});

api.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();
  const url = config.url || "";

  const isAuthRoute =
    url.includes("/auth/admin/login/") ||
    url.includes("/auth/token/refresh/") ||
    url.includes("/auth/admin/forgot-password/") ||
    url.includes("/auth/admin/reset-password/");

  const isPublicGet = method === "get" && !url.includes("/admin");

  if (!isAuthRoute && !isPublicGet) {
    const token = localStorage.getItem("bhada_admin_access");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthRoute =
      url.includes("/auth/admin/login/") ||
      url.includes("/auth/admin/forgot-password/") ||
      url.includes("/auth/admin/reset-password/");

    if (status === 401 && !isAuthRoute) {
      localStorage.removeItem("bhada_admin_access");
      localStorage.removeItem("bhada_admin_refresh");
    }
    return Promise.reject(error);
  }
);

export default api;
