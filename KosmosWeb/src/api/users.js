import API from "./axios";

// obtener usuarios
export const getUsers = async () => {
  const res = await API.get("/users");
  return res.data;
};

// obtener usuario por ID
export const getUserById = async (id) => {
  const res = await API.get(`/users/${id}`);
  return res.data;
};

// actualizar usuario por ID
export const updateUser = async (id, userData) => {
  const res = await API.put(`/users/${id}`, userData);
  return res.data;
};