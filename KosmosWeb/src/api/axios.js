import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/v1", // Cambiar el puerto si es necesario cuando corran local.
  headers: {
    "Content-Type": "application/json",
  },
});

// interceptor para JWT
API.interceptors.request.use((config) => {
  // support multiple possible storage keys for the JWT
  const tokenKeys = ["token", "authToken", "accessToken"];
  let token = null;
  let usedKey = null;
  for (const k of tokenKeys) {
    const t = localStorage.getItem(k);
    if (t) {
      token = t;
      usedKey = k;
      break;
    }
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log(`[AXIOS DEBUG] Using token from localStorage key: ${usedKey}`);
  }
  // Attach active business id if available
  const activeBusinessId =
    localStorage.getItem("activeBusinessId") ||
    (() => {
      try {
        const b = JSON.parse(localStorage.getItem("activeBusiness") || "null");
        return b && (b.business_id || b.id || b._id)
          ? String(b.business_id || b.id || b._id)
          : null;
      } catch (e) {
        return null;
      }
    })();
  if (activeBusinessId) {
    config.headers["X-Business-ID"] = activeBusinessId;
    console.log("[AXIOS DEBUG] X-Business-ID header set:", activeBusinessId);
  }
  // Debug: mostrar el header Authorization en cada request
  if (config.headers.Authorization) {
    console.log(
      "[AXIOS DEBUG] Authorization header:",
      config.headers.Authorization,
    );
  } else {
    console.log("[AXIOS DEBUG] No Authorization header set for this request.");
  }
  return config;
});

export default API;
