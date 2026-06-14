import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token on every request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem("refresh_token");
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_URL}/auth/refresh?refresh_token=${refresh}`);
          localStorage.setItem("access_token", data.access_token);
          original.headers.Authorization = `Bearer ${data.access_token}`;
          return api(original);
        } catch {
          localStorage.clear();
          window.location.href = "/login";
        }
      } else {
        localStorage.clear();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; password: string; first_name: string; last_name: string; phone?: string }) =>
    api.post("/auth/register", data),
  login: (email: string, password: string) => api.post("/auth/login", { email, password }),
  me: () => api.get("/auth/me"),
  changePassword: (current_password: string, new_password: string) =>
    api.post("/auth/change-password", { current_password, new_password }),
};

// ─── Loans ───────────────────────────────────────────────────────────────────
export const loanApi = {
  getLoanTypes: () => api.get("/loans/types"),
  apply: (data: object) => api.post("/loans/apply", data),
  myApplications: (params?: object) => api.get("/loans/my-applications", { params }),
  myApplication: (id: number) => api.get(`/loans/my-applications/${id}`),
  // Admin
  allApplications: (params?: object) => api.get("/loans/all", { params }),
  getApplication: (id: number) => api.get(`/loans/${id}`),
  updateApplication: (id: number, data: object) => api.put(`/loans/${id}`, data),
  getAnalytics: () => api.get("/loans/analytics"),
};

// ─── Documents ───────────────────────────────────────────────────────────────
export const documentApi = {
  upload: (formData: FormData) =>
    api.post("/documents/upload", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  myDocuments: (application_id?: number) =>
    api.get("/documents/my-documents", { params: application_id ? { application_id } : {} }),
  delete: (id: number) => api.delete(`/documents/${id}`),
  verify: (id: number) => api.put(`/documents/${id}/verify`),
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const userApi = {
  list: (params?: object) => api.get("/users/", { params }),
  getUser: (id: number) => api.get(`/users/${id}`),
  updateProfile: (data: object) => api.put("/users/me/profile", data),
  updateStatus: (id: number, is_active: boolean) =>
    api.put(`/users/${id}/status?is_active=${is_active}`),
  listOfficers: () => api.get("/users/officers/list"),
};
