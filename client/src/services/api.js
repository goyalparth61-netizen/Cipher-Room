import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  timeout: 10000,
});

export const healthCheck = () => api.get("/health");
export const login = (payload) => api.post("/auth/login", payload);
export const register = (payload) => api.post("/auth/register", payload);
export const getDashboard = () => api.get("/dashboard");
export const getActiveMission = () => api.get("/missions/active");
export const getMissionHint = (missionId) =>
  api.get(`/missions/${missionId}/hint`);
export const submitMission = (missionId, payload) =>
  api.post(`/missions/${missionId}/submit`, payload);
export const getLeaderboard = () => api.get("/leaderboard");
export const getAchievements = () => api.get("/achievements");
export const getProfile = () => api.get("/profile");
export const chatWithAI = (payload) => api.post("/ai/chat", payload);

export default api;
