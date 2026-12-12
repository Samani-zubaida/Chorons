import axios from "axios";

function resolveApiBaseUrl() {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "").replace(/\/api$/, "");
  }

  if (import.meta.env.DEV) {
    return "http://localhost:5000";
  }

  console.error(
    "VITE_API_URL is not configured. Set VITE_API_URL in your deployment environment variables."
  );
  return "";
}

const API_BASE_URL = resolveApiBaseUrl();

const TOKEN_KEY = "chorons_auth_token";
const USER_KEY = "chorons_auth_user";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 45000,
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isLoginCall = url.includes("/auth/login");

    if (status === 401 && !isLoginCall) {
      clearStoredAuth();
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  me: () => api.get("/auth/me"),
};

export const adminAPI = {
  getInstructors: () => api.get("/admin/instructors"),
  createInstructor: (data) => api.post("/admin/instructors", data),
  getInstructorById: (id) => api.get(`/admin/instructors/${id}`),
  updateInstructor: (id, data) => api.put(`/admin/instructors/${id}`, data),
  deleteInstructor: (id) => api.delete(`/admin/instructors/${id}`),

  getCourses: () => api.get("/admin/courses"),
  createCourse: (data) => api.post("/admin/courses", data),
  getCourseById: (id) => api.get(`/admin/courses/${id}`),
  updateCourse: (id, data) => api.put(`/admin/courses/${id}`, data),
  deleteCourse: (id) => api.delete(`/admin/courses/${id}`),

  getBatchesByCourse: (courseId) => api.get(`/admin/courses/${courseId}/batches`),
  createBatch: (courseId, data) => api.post(`/admin/courses/${courseId}/batches`, data),
  updateBatch: (batchId, data) => api.put(`/admin/batches/${batchId}`, data),
  deleteBatch: (batchId) => api.delete(`/admin/batches/${batchId}`),

  getLectures: (params = {}) => api.get("/admin/lectures", { params }),
  getLectureById: (id) => api.get(`/admin/lectures/${id}`),
  scheduleLecture: (data) => api.post("/admin/lectures", data),
  updateLecture: (id, data) => api.put(`/admin/lectures/${id}`, data),
  cancelLecture: (id) => api.patch(`/admin/lectures/${id}/cancel`),
  deleteLecture: (id) => api.delete(`/admin/lectures/${id}`),
};

export const instructorAPI = {
  getLectures: (params = {}) => api.get("/instructor/lectures", { params }),
  getLectureById: (id) => api.get(`/instructor/lectures/${id}`),
  getProfile: () => api.get("/instructor/profile"),
};

export default api;
