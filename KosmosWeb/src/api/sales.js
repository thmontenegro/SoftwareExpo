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
  try {
    console.debug('[getSales] using API baseURL:', API.defaults && API.defaults.baseURL);
    const res = await API.get('/sales/', { params, headers });
    return res.data?.data || res.data?.sales || res.data || res;
  } catch (err) {
    console.error('[getSales] network/error response:', err?.message || err);
    try {
      console.error('[getSales] axios error response.data:', err.response && err.response.data);
      console.error('[getSales] axios error response.status:', err.response && err.response.status);
      console.error('[getSales] axios error request:', err.request);
    } catch (e) {}
    throw err;
  }
};

// crear venta
export const createSale = async (payload = {}, options = {}) => {
  const tokenKeys = ['token', 'authToken', 'accessToken'];
  let token = null;
  for (const k of tokenKeys) {
    const t = localStorage.getItem(k);
    if (t) { token = t; break; }
  }

  const activeBusinessId = options.business_id || localStorage.getItem('activeBusinessId') || (() => {
    try { const b = JSON.parse(localStorage.getItem('activeBusiness') || 'null'); return b && (b.business_id || b.id || b._id) ? String(b.business_id || b.id || b._id) : null; } catch(e){ return null; }
  })();

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (activeBusinessId) headers['X-Business-ID'] = activeBusinessId;

  const res = await API.post('/sales/', payload, { headers });
  return res.data?.data || res.data || res;
};

// obtener detalle de una venta (incluye items)
export const getSaleById = async (saleId, params = {}) => {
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

  const res = await API.get(`/sales/${saleId}`, { params, headers });
  return res.data?.data || res.data || res;
};

export default {
  getSales,
  createSale,
};

// obtener resumen/metricas de ventas para el dashboard
export const getSalesSummary = async (params = {}) => {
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

  console.debug('[getSalesSummary] request params:', params, 'headers:', headers);
  try {
    const res = await API.get('/sales/summary', { params, headers });
    return res.data?.data || res.data || res;
  } catch (err) {
    console.error('[getSalesSummary] error:', err?.message || err);
    try { console.error('[getSalesSummary] axios response:', err.response && err.response.data); } catch(e){}
    throw err;
  }
};
