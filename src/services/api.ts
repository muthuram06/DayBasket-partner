import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },

  // Allow additional time for the Render backend to wake up.
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("partner_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;