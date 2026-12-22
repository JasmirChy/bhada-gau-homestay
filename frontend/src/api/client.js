import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api",
});

api.interceptors.request.use((config) => {
  const isAuthRoute =
    config.url?.includes("/auth/admin/login/") ||
    config.url?.includes("/auth/token/refresh/");

  if (!isAuthRoute) {
    const token = localStorage.getItem("bhada_admin_access");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});


export default api;
