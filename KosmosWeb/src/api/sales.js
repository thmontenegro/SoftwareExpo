import API from './axios';

// obtener ventas para el usuario/negocio (acepta filtros opcionales: status, start_date, end_date)
export const getSales = async (params = {}) => {
  // build fallback headers in case interceptor didn't attach Authorization or X-Business-ID
  const tokenKeys = ['token', 'authToken', 'accessToken'];
  let token = null;
  for (const k of tokenKeys) {
    const t = localStorage.getItem(k);
    if (t) { token = t; break; }
  }
  const activeBusinessId = localStorage.getItem('activeBusinessId') || (() => {
    try { const b = JSON.parse(localStorage.getItem('activeBusiness') || 'null'); return b && (b.business_id || b.id || b._id) ? String(b.business_id || b.id || b._id) : null; } catch(e){ return null; }
  })();

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (activeBusinessId) headers['X-Business-ID'] = activeBusinessId;

  console.debug('[getSales] request params:', params, 'headers:', headers);

  const res = await API.get('/sales', { params, headers });
  // normalize common shapes
  return res.data?.data || res.data?.sales || res.data || res;
};

export default {
  getSales,
};
