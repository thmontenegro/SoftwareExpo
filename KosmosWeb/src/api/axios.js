import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5001/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

// interceptor para JWT
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Debug: mostrar el header Authorization en cada request
  if (config.headers.Authorization) {
    console.log('[AXIOS DEBUG] Authorization header:', config.headers.Authorization);
  } else {
    console.log('[AXIOS DEBUG] No Authorization header set for this request.');
  }
  return config;
});

export default API;