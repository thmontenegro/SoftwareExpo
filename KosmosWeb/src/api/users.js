import API from "./axios";

// obtener usuarios
export const getUsers = async () => {
  const res = await API.get("/users");
  return res.data;
};

// obtener perfil del usuario autenticado
export const getProfile = async () => {
  const res = await API.get('/users/profile');
  return res.data;
};

// obtener usuario por ID (o perfil si id es 'me')
export const getUserById = async (id) => {
  if (id === 'me' || id === undefined || id === null || id === '') {
    return getProfile();
  }
  const res = await API.get(`/users/${id}`);
  return res.data;
};

// actualizar usuario por ID
export const updateUser = async (id, userData) => {
  const res = await API.put(`/users/${id}`, userData);
  return res.data;
};