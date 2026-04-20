import API from "./axios";

// LOGIN
export const login = async (email, password) => {
  const res = await API.post("/auth/login", {
    email,
    password,
  });

  const token = res.data?.data?.token;
  const user = res.data?.data?.user;

  if (token) {
    localStorage.setItem("token", token);
    // Extraer userId del token si no viene en el objeto user
    try {
      // JWT: header.payload.signature
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload.user_id || payload.id || payload._id;
      if (userId) {
        localStorage.setItem("userId", userId);
      }
    } catch (e) {
      // Si el token no es válido, no guardar userId
    }
  }
  // Si el backend también envía el objeto user, preferir ese valor
  if (user && (user.id || user._id || user.user_id)) {
    localStorage.setItem("userId", user.id || user._id || user.user_id);
  }

  return res.data;
};

// REGISTER
export const register = async (userData) => {
  const res = await API.post("/auth/register", userData);
  return res.data;
};

// LOGOUT (simple pero útil)
export const logout = () => {
  localStorage.removeItem("token");
};