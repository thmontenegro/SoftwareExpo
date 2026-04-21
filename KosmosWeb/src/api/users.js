import API from "./axios";

// eliminar negocio
export const deleteBusiness = async (business_id) => {
  const res = await API.delete(`/businesses/${business_id}`);
  return res.data;
};

// actualizar nombre del negocio
export const updateBusinessName = async (business_id, business_name) => {
  const res = await API.put(`/businesses/${business_id}`, { business_name });
  return res.data;
};

// crear negocio
export const createBusiness = (data) => API.post("/businesses/", data);

// obtener negocios del usuario autenticado
export const getMyBusinesses = async () => {
  const res = await API.get("/businesses/my");
  return res.data?.data || [];
};

// obtener productos (incluye proveedor) por negocio
export const getProductsByBusiness = async (businessId) => {
  const res = await API.get(`/businesses/${businessId}/products`);
  // Some backends return { data: [...] } or { products: [...] } — normalize
  return res.data?.data || res.data?.products || res.data || res;
};

// obtener proveedores por negocio
export const getSuppliersByBusiness = async (businessId) => {
  const res = await API.get(`/businesses/${businessId}/suppliers`);
  // normalize common shapes: { data: [...] } or { suppliers: [...] }
  return res.data?.data || res.data?.suppliers || res.data || res;
};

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