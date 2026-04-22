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
  const arr = res.data?.data || res.data?.businesses || res.data || [];
  try {
    const existing = localStorage.getItem('activeBusinessId');
    if (!existing && Array.isArray(arr) && arr.length > 0) {
      const first = arr[0];
      const id = first.business_id || first.id || first._id || first.businessId || null;
      if (id) {
        localStorage.setItem('activeBusinessId', String(id));
        try { localStorage.setItem('activeBusiness', JSON.stringify(first)); } catch (e) {}
        console.log('[API] set activeBusinessId from getMyBusinesses:', id);
      }
    }
  } catch (e) {
    console.debug('Error setting activeBusinessId from getMyBusinesses', e);
  }
  return arr;
};

// obtener productos (incluye proveedor) por negocio
export const getProductsByBusiness = async (businessId) => {
  const res = await API.get(`/businesses/${businessId}/products`);
  return res.data?.data || res.data?.products || res.data || res;
};

// obtener productos del negocio activo (usa X-Business-ID)
export const getProducts = async () => {
  const res = await API.get('/products/');
  return res.data?.data || res.data?.products || res.data || res;
};

// crear producto en el negocio activo (usa X-Business-ID desde interceptor)
export const createProduct = async (payload = {}) => {
  const res = await API.post('/products/', payload);
  return res.data?.data || res.data || res;
};

// actualizar producto por id (usa X-Business-ID desde interceptor)
export const updateProduct = async (productId, payload = {}) => {
  const res = await API.put(`/products/${productId}`, payload);
  return res.data?.data || res.data || res;
};

// obtener proveedores por negocio
export const getSuppliersByBusiness = async (businessId) => {
  const res = await API.get(`/businesses/${businessId}/suppliers`);
  return res.data?.data || res.data?.suppliers || res.data || res;
};

// crear proveedor en el negocio activo (usa X-Business-ID desde interceptor)
export const createSupplier = async (payload = {}) => {
  const res = await API.post('/suppliers/', payload);
  return res.data?.data || res.data || res;
};

// obtener empleados por negocio
export const getEmployeesByBusiness = async (businessId) => {
  const res = await API.get(`/businesses/${businessId}/employees`);
  return res.data?.data || res.data?.employees || res.data || res;
};

// crear empleado en el negocio activo (usa X-Business-ID desde interceptor)
export const createEmployee = async (payload = {}, businessId = null) => {
  const config = businessId ? { headers: { 'X-Business-ID': String(businessId) } } : undefined;
  const res = await API.post('/employees/', payload, config);
  return res.data?.data || res.data || res;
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

// sales-related helpers moved to src/api/sales.js
