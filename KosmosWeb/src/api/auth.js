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
  }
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