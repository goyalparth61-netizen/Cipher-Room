import axios from "axios";
import type {
  LoginCredentials,
  LoginResponse,
  SignupCredentials,
  SignupResponse,
  ApiErrorResponse,
} from "@/types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8001",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 — clear tokens on auth failure
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("current_user");
    }
    return Promise.reject(error);
  },
);

// --- Auth API ---

export async function signupUser(
  credentials: SignupCredentials,
): Promise<SignupResponse> {
  const { data } = await api.post<SignupResponse>(
    "/api/v1/auth/signup",
    credentials,
  );
  return data;
}

export async function loginUser(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  const { data: response } = await api.post("/api/v1/auth/login", credentials);

  // Backend wraps all responses in APIResponse { success, data, message, error }
  // Extract the actual payload from response.data
  const payload = response.data as LoginResponse;

  // Store tokens & user securely
  localStorage.setItem("access_token", payload.access_token);
  localStorage.setItem("refresh_token", payload.refresh_token);
  localStorage.setItem("current_user", JSON.stringify(payload.user));

  return payload;
}

export function getStoredUser() {
  const raw = localStorage.getItem("current_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    if (data?.detail) return data.detail;
    if (data?.message) return data.message;
    if (!error.response) return "Server unavailable. Connection refused.";
    return `Error ${error.response.status}: Authentication failed.`;
  }
  if (error instanceof Error) return error.message;
  return "An unknown error occurred.";
}

// --- Profile API ---

export async function fetchProfile() {
  const { data } = await api.get("/api/v1/auth/me");
  return data;
}

export async function logoutUser() {
  const { data } = await api.post("/api/v1/auth/logout");
  return data;
}

// --- Profile Settings API ---

export async function updateProfile(payload: {
  username?: string;
  email?: string;
}) {
  const { data } = await api.put("/api/v1/auth/me", payload);
  return data;
}

export async function changePassword(payload: {
  current_password: string;
  new_password: string;
}) {
  const { data } = await api.post("/api/v1/auth/change-password", payload);
  return data;
}

export async function updateNotificationSettings(payload: {
  mission_updates?: boolean;
  achievement_alerts?: boolean;
  leaderboard_updates?: boolean;
  security_alerts?: boolean;
}) {
  const { data } = await api.put("/api/v1/auth/notifications", payload);
  return data;
}

export async function updatePrivacySettings(payload: {
  profile_visibility?: boolean;
  online_status?: boolean;
  activity_sharing?: boolean;
}) {
  const { data } = await api.put("/api/v1/auth/privacy", payload);
  return data;
}

export default api;
