import { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar';
import lyraIcon from '../assets/icons/lyraIcon.png';
import addIcon from '../assets/icons/add.svg';
import closeIcon from '../assets/icons/close.svg';
import editIcon from '../assets/icons/edit.svg';
import deleteIcon from '../assets/icons/delete.svg';
import { createProduct, getMyBusinesses, getProducts, getProductsByBusiness, getSuppliersByBusiness, updateProduct } from '../api/users';
import '../styles/Inventory.css';

const statusLabels = {
  disponible: 'Disponible',
  'stock-bajo': 'Stock bajo',
  agotado: 'Agotado',
};

const getStockStatus = (stock) => {
  const qty = Number(stock || 0);
  if (qty <= 0) return 'agotado';
  if (qty <= 10) return 'stock-bajo';
  return 'disponible';
};

const formatCurrency = (value) => {
  const n = Number(value || 0);
  if (!Number.isFinite(n)) return 'C$0.00';
  return `C$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;
};

function Inventory() {
  const CAN_CREATE_PRODUCT = true;
  const [products, setProducts] = useState([]);
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState('todos');
  const [isLoading, setIsLoading] = useState(true);
  const [errorState, setErrorState] = useState('');

  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showEditProductModal, setShowEditProductModal] = useState(false);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const [productSubmitError, setProductSubmitError] = useState('');
  const [productSubmitSuccess, setProductSubmitSuccess] = useState('');
  const [newProductForm, setNewProductForm] = useState({
    name: '',
    description: '',
    price: '',
    cost_price: '',
    stock_quantity: '',
    supplier_id: '',
  });
  const [editProductForm, setEditProductForm] = useState({
    product_id: '',
    name: '',
    description: '',
    price: '',
    cost_price: '',
    stock_quantity: '',
    supplier_id: '',
  });

  const fetchInventory = async () => {
    setIsLoading(true);
    setErrorState('');

    try {
      let businessId = localStorage.getItem('activeBusinessId') || (() => {
        try {
          const b = JSON.parse(localStorage.getItem('activeBusiness') || 'null');
          return b && (b.business_id || b.id || b._id) ? String(b.business_id || b.id || b._id) : '';
        } catch (e) {
          return '';
        }
      })();

      if (!businessId) {
        const businesses = await getMyBusinesses();
        if (Array.isArray(businesses) && businesses.length > 0) {
          const first = businesses[0];
          businessId = String(first.business_id || first.id || first._id || first.businessId || '');
          if (businessId) {
            localStorage.setItem('activeBusinessId', businessId);
            try { localStorage.setItem('activeBusiness', JSON.stringify(first)); } catch (e) {}
          }
        }
      }

      if (!businessId) {
        setProducts([]);
        setSupplierOptions([]);
        setErrorState('No hay negocio activo seleccionado.');
        return;
      }

      const [productsRaw, suppliersRaw] = await Promise.all([
        getProducts().catch(() => getProductsByBusiness(businessId)),
        getSuppliersByBusiness(businessId).catch(() => []),
      ]);

      const list = Array.isArray(productsRaw) ? productsRaw : [];
      const supplierNameById = (Array.isArray(suppliersRaw) ? suppliersRaw : []).reduce((acc, s) => {
        const id = String(s.supplier_id || s.id || s._id || '');
        if (id) acc[id] = s.name || s.supplier_name || 'Proveedor';
        return acc;
      }, {});

      const mapped = list.map((p, idx) => {
        const stock = Number(p.stock_quantity || 0);
        const unitPrice = Number(p.price || 0);
        const unitCost = Number(p.cost_price || 0);
        const supplierId = String(p.supplier_id || p.supplierId || '');
        return {
          sku: String(p.product_id || p.id || p._id || `prod-${idx}`),
          product: p.name || 'Sin nombre',
          description: p.description || 'Sin descripcion',
          stock,
          supplier: p.supplier_name || supplierNameById[supplierId] || 'Sin proveedor',
          supplierId,
          status: getStockStatus(stock),
          price: unitPrice,
          costPrice: unitCost,
          createdAt: p.created_at || '',
        };
      });

      const suppliersArray = Array.isArray(suppliersRaw) ? suppliersRaw : [];
      const normalizedSuppliers = suppliersArray.map((s, idx) => ({
        supplier_id: String(s.supplier_id || s.id || s._id || `sup-${idx}`),
        name: s.name || s.supplier_name || 'Proveedor',
      }));

      setProducts(mapped);
      setSupplierOptions(normalizedSuppliers);
      setErrorState('');
    } catch (err) {
      const backendMessage = err?.response?.data?.message;
      setProducts([]);
      setErrorState(backendMessage || 'No se pudo cargar el inventario.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    const run = async () => {
      if (!mounted) return;
      await fetchInventory();
    };

    run();

    const onActiveBusiness = (event) => {
      if (!mounted) return;
      const nextBusinessId = event?.detail;
      if (nextBusinessId) localStorage.setItem('activeBusinessId', String(nextBusinessId));
      run();
    };

    window.addEventListener('activeBusinessChanged', onActiveBusiness);
    return () => {
      mounted = false;
      window.removeEventListener('activeBusinessChanged', onActiveBusiness);
    };
  }, []);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesSearch = !q
        || item.product.toLowerCase().includes(q)
        || item.sku.toLowerCase().includes(q)
        || item.supplier.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (stockFilter === 'todos') return true;
      return item.status === stockFilter;
    });
  }, [products, searchQuery, stockFilter]);

  const totalValue = useMemo(
    () => products.reduce((acc, item) => acc + (Number(item.stock) * Number(item.price || 0)), 0),
    [products],
  );

  const inventoryMetrics = useMemo(() => {
    const lowStock = products.filter((p) => p.status === 'stock-bajo').length;
    const outOfStock = products.filter((p) => p.status === 'agotado').length;
    return [
      { label: 'Total de productos', value: String(products.length), detail: `${products.length} registrados en el negocio` },
      { label: 'Stock bajo', value: String(lowStock), detail: lowStock ? 'Requieren reposicion pronto' : 'Sin alertas de stock bajo' },
      { label: 'Agotados', value: String(outOfStock), detail: outOfStock ? 'Sin existencias actualmente' : 'Todos con disponibilidad' },
      { label: 'Valor estimado', value: formatCurrency(totalValue), detail: 'Calculado con stock x precio' },
    ];
  }, [products, totalValue]);

  const recentProducts = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    });
    return sorted.slice(0, 4);
  }, [products]);

  const inventoryAlerts = useMemo(() => {
    const lowStock = products.filter((p) => p.status === 'stock-bajo').length;
    const outOfStock = products.filter((p) => p.status === 'agotado').length;
    const withSupplier = products.filter((p) => p.supplier && p.supplier !== 'Sin proveedor').length;
    return [
      { title: 'Reposicion urgente', detail: `${outOfStock} productos agotados y ${lowStock} con stock bajo.` },
      { title: 'Cobertura con proveedor', detail: `${withSupplier} productos tienen proveedor asociado.` },
      { title: 'Productos visibles', detail: `${filteredRows.length} productos segun filtros actuales.` },
    ];
  }, [products, filteredRows.length]);

  const openAddProductModal = () => {
    setProductSubmitError('');
    setProductSubmitSuccess('');
    setNewProductForm({
      name: '',
      description: '',
      price: '',
      cost_price: '',
      stock_quantity: '',
      supplier_id: '',
    });
    setShowAddProductModal(true);
  };

  const closeAddProductModal = () => {
    setShowAddProductModal(false);
    setIsSubmittingProduct(false);
    setProductSubmitError('');
    setProductSubmitSuccess('');
  };

  const openEditProductModal = (item) => {
    setProductSubmitError('');
    setProductSubmitSuccess('');
    setEditProductForm({
      product_id: item.sku,
      name: item.product || '',
      description: item.description || '',
      price: item.price ? String(item.price) : '',
      cost_price: item.costPrice ? String(item.costPrice) : '',
      stock_quantity: String(item.stock ?? ''),
      supplier_id: item.supplierId || '',
    });
    setShowEditProductModal(true);
  };

  const closeEditProductModal = () => {
    setShowEditProductModal(false);
    setIsSubmittingProduct(false);
    setProductSubmitError('');
    setProductSubmitSuccess('');
  };

  const submitNewProduct = async (event) => {
    event.preventDefault();

    const payload = {
      name: newProductForm.name.trim(),
      description: newProductForm.description.trim(),
      price: Number(newProductForm.price),
      cost_price: Number(newProductForm.cost_price),
      stock_quantity: Number(newProductForm.stock_quantity || 0),
      supplier_id: newProductForm.supplier_id || null,
    };

    if (!payload.name) {
      setProductSubmitError('El nombre del producto es obligatorio.');
      return;
    }

    if (!Number.isFinite(payload.price) || payload.price <= 0) {
      setProductSubmitError('El precio de venta debe ser mayor que cero.');
      return;
    }

    if (!Number.isFinite(payload.cost_price) || payload.cost_price <= 0) {
      setProductSubmitError('El costo debe ser mayor que cero.');
      return;
    }

    if (!Number.isFinite(payload.stock_quantity) || payload.stock_quantity < 0) {
      setProductSubmitError('El stock no puede ser negativo.');
      return;
    }

    setIsSubmittingProduct(true);
    setProductSubmitError('');
    setProductSubmitSuccess('');

    try {
      await createProduct(payload);
      setProductSubmitSuccess('Producto agregado correctamente.');
      await fetchInventory();
      setTimeout(() => {
        closeAddProductModal();
      }, 600);
    } catch (err) {
      const backendMessage = err?.response?.data?.message;
      setProductSubmitError(backendMessage || 'No se pudo agregar el producto.');
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  const submitEditProduct = async (event) => {
    event.preventDefault();

    const payload = {
      name: editProductForm.name.trim(),
      description: editProductForm.description.trim(),
      price: Number(editProductForm.price),
      cost_price: Number(editProductForm.cost_price),
      stock_quantity: Number(editProductForm.stock_quantity || 0),
      supplier_id: editProductForm.supplier_id || null,
    };

    if (!editProductForm.product_id) {
      setProductSubmitError('No se pudo identificar el producto a editar.');
      return;
    }
    if (!payload.name) {
      setProductSubmitError('El nombre del producto es obligatorio.');
      return;
    }
    if (!Number.isFinite(payload.price) || payload.price <= 0) {
      setProductSubmitError('El precio de venta debe ser mayor que cero.');
      return;
    }
    if (!Number.isFinite(payload.cost_price) || payload.cost_price <= 0) {
      setProductSubmitError('El costo debe ser mayor que cero.');
      return;
    }
    if (!Number.isFinite(payload.stock_quantity) || payload.stock_quantity < 0) {
      setProductSubmitError('El stock no puede ser negativo.');
      return;
    }

    setIsSubmittingProduct(true);
    setProductSubmitError('');
    setProductSubmitSuccess('');

    try {
      await updateProduct(editProductForm.product_id, payload);
      setProductSubmitSuccess('Producto actualizado correctamente.');
      await fetchInventory();
      setTimeout(() => {
        closeEditProductModal();
      }, 600);
    } catch (err) {
      const backendMessage = err?.response?.data?.message;
      setProductSubmitError(backendMessage || 'No se pudo actualizar el producto.');
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  return (
    <main className="inventory-page">
      <Navbar />
      <section className="inventory-content">
        <header className="inventory-topbar">
          <div className="inventory-topbar-actions">
            <button type="button" className="inventory-lyra-chip">
              <img src={lyraIcon} alt="Lyra" />
              <span>Lyra</span>
            </button>
          </div>
        </header>

        <header className="inventory-header">
          <h1>Inventario</h1>
          <p>Gestion integral de productos, stock y reposiciones prioritarias</p>
        </header>

        <section className="inventory-grid">
          <section className="inventory-toolbar">
            <input
              type="search"
              placeholder="Buscar producto o ID"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} aria-label="Filtro principal">
              <option value="todos">Todo</option>
              <option value="disponible">Disponible</option>
              <option value="stock-bajo">Stock bajo</option>
              <option value="agotado">Agotado</option>
            </select>
            <button
              type="button"
              className="inventory-primary-btn"
              disabled={!CAN_CREATE_PRODUCT}
              onClick={openAddProductModal}
              title={!CAN_CREATE_PRODUCT ? 'No disponible con los endpoints actuales' : 'Agregar Producto'}
            >
              <img src={addIcon} alt="add" className="inventory-add-icon" />
              <span>Agregar Producto</span>
            </button>
          </section>

          <section className="inventory-metrics">
            {inventoryMetrics.slice(0, 3).map((metric) => (
              <article key={metric.label} className="inventory-metric-card">
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
                <small>{metric.detail}</small>
              </article>
            ))}
          </section>

          <article className="inventory-panel">
            <div className="inventory-panel-head">
              <h2>Inventario general</h2>
              <span>{filteredRows.length} registros</span>
            </div>
            <div className="inventory-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Producto</th>
                    <th>Descripcion</th>
                    <th>Precio</th>
                    <th>Costo</th>
                    <th>Stock</th>
                    <th>Proveedor</th>
                    <th>Estado</th>
                    <th className="inventory-actions-col" aria-label="Eliminar" />
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan="9" className="inventory-table-state">Cargando inventario...</td></tr>
                  ) : errorState ? (
                    <tr><td colSpan="9" className="inventory-table-state inventory-table-state-error">{errorState}</td></tr>
                  ) : filteredRows.length === 0 ? (
                    <tr><td colSpan="9" className="inventory-table-state">No hay productos para los filtros seleccionados.</td></tr>
                  ) : (
                    filteredRows.map((item) => (
                      <tr key={item.sku}>
                        <td>{item.sku}</td>
                        <td>{item.product}</td>
                        <td>{item.description}</td>
                        <td>{formatCurrency(item.price)}</td>
                        <td>{formatCurrency(item.costPrice)}</td>
                        <td>{item.stock}</td>
                        <td>{item.supplier}</td>
                        <td>
                          <span className={`inventory-status ${item.status}`}>{statusLabels[item.status]}</span>
                        </td>
                        <td className="inventory-actions-col">
                          <div className="inventory-actions">
                            <button type="button" className="inventory-icon-btn" aria-label={`Editar ${item.product}`} onClick={() => openEditProductModal(item)}>
                              <img src={editIcon} alt="" />
                            </button>
                            <button type="button" className="inventory-icon-btn" aria-label={`Eliminar ${item.product}`}>
                              <img src={deleteIcon} alt="" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </article>

          <aside className="inventory-sidepanel">
            <div className="inventory-side-card">
              <h3>Movimientos recientes</h3>
              <ul>
                {recentProducts.length ? recentProducts.map((item) => (
                  <li key={`recent-${item.sku}`}>
                    <strong>{item.product}</strong>
                    <small>{item.createdAt ? `Registrado: ${String(item.createdAt).slice(0, 10)}` : 'Sin fecha disponible'}</small>
                  </li>
                )) : (
                  <li>
                    <small>No hay productos recientes para mostrar.</small>
                  </li>
                )}
              </ul>
            </div>

            <div className="inventory-side-card">
              <h3>Resumen operativo</h3>
              <ul>
                {inventoryAlerts.map((alert) => (
                  <li key={alert.title}>
                    <strong>{alert.title}</strong>
                    <small>{alert.detail}</small>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>

        {showAddProductModal && (
          <div className="inventory-modal-overlay" onMouseDown={closeAddProductModal}>
            <div className="inventory-modal" onMouseDown={(e) => e.stopPropagation()}>
              <button className="inventory-modal-close" onClick={closeAddProductModal} aria-label="Cerrar">
                <img src={closeIcon} alt="close" width="18" height="18" />
              </button>
              <h3>Agregar producto</h3>
              <form onSubmit={submitNewProduct}>
                <input
                  placeholder="Nombre"
                  value={newProductForm.name}
                  onChange={(e) => setNewProductForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                  disabled={isSubmittingProduct}
                />
                <input
                  placeholder="Descripcion"
                  value={newProductForm.description}
                  onChange={(e) => setNewProductForm((prev) => ({ ...prev, description: e.target.value }))}
                  disabled={isSubmittingProduct}
                />
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Precio de venta"
                  value={newProductForm.price}
                  onChange={(e) => setNewProductForm((prev) => ({ ...prev, price: e.target.value }))}
                  required
                  disabled={isSubmittingProduct}
                />
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Costo"
                  value={newProductForm.cost_price}
                  onChange={(e) => setNewProductForm((prev) => ({ ...prev, cost_price: e.target.value }))}
                  required
                  disabled={isSubmittingProduct}
                />
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Stock inicial"
                  value={newProductForm.stock_quantity}
                  onChange={(e) => setNewProductForm((prev) => ({ ...prev, stock_quantity: e.target.value }))}
                  disabled={isSubmittingProduct}
                />
                <select
                  value={newProductForm.supplier_id}
                  onChange={(e) => setNewProductForm((prev) => ({ ...prev, supplier_id: e.target.value }))}
                  disabled={isSubmittingProduct}
                >
                  <option value="">Sin proveedor</option>
                  {supplierOptions.map((supplier) => (
                    <option key={supplier.supplier_id} value={supplier.supplier_id}>{supplier.name}</option>
                  ))}
                </select>
                {productSubmitError && <small className="inventory-submit-error">{productSubmitError}</small>}
                {productSubmitSuccess && <small className="inventory-submit-success">{productSubmitSuccess}</small>}
                <div className="inventory-modal-actions">
                  <button type="button" className="inventory-btn-cancel" onClick={closeAddProductModal} disabled={isSubmittingProduct}>Cancelar</button>
                  <button type="submit" className="inventory-btn-submit" disabled={isSubmittingProduct}>
                    {isSubmittingProduct ? 'Guardando...' : 'Guardar producto'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showEditProductModal && (
          <div className="inventory-modal-overlay" onMouseDown={closeEditProductModal}>
            <div className="inventory-modal" onMouseDown={(e) => e.stopPropagation()}>
              <button className="inventory-modal-close" onClick={closeEditProductModal} aria-label="Cerrar">
                <img src={closeIcon} alt="close" width="18" height="18" />
              </button>
              <h3>Editar producto</h3>
              <form onSubmit={submitEditProduct}>
                <input
                  placeholder="Nombre"
                  value={editProductForm.name}
                  onChange={(e) => setEditProductForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                  disabled={isSubmittingProduct}
                />
                <input
                  placeholder="Descripcion"
                  value={editProductForm.description}
                  onChange={(e) => setEditProductForm((prev) => ({ ...prev, description: e.target.value }))}
                  disabled={isSubmittingProduct}
                />
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Precio de venta"
                  value={editProductForm.price}
                  onChange={(e) => setEditProductForm((prev) => ({ ...prev, price: e.target.value }))}
                  required
                  disabled={isSubmittingProduct}
                />
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Costo"
                  value={editProductForm.cost_price}
                  onChange={(e) => setEditProductForm((prev) => ({ ...prev, cost_price: e.target.value }))}
                  required
                  disabled={isSubmittingProduct}
                />
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Stock"
                  value={editProductForm.stock_quantity}
                  onChange={(e) => setEditProductForm((prev) => ({ ...prev, stock_quantity: e.target.value }))}
                  disabled={isSubmittingProduct}
                />
                <select
                  value={editProductForm.supplier_id}
                  onChange={(e) => setEditProductForm((prev) => ({ ...prev, supplier_id: e.target.value }))}
                  disabled={isSubmittingProduct}
                >
                  <option value="">Sin proveedor</option>
                  {supplierOptions.map((supplier) => (
                    <option key={supplier.supplier_id} value={supplier.supplier_id}>{supplier.name}</option>
                  ))}
                </select>
                {productSubmitError && <small className="inventory-submit-error">{productSubmitError}</small>}
                {productSubmitSuccess && <small className="inventory-submit-success">{productSubmitSuccess}</small>}
                <div className="inventory-modal-actions">
                  <button type="button" className="inventory-btn-cancel" onClick={closeEditProductModal} disabled={isSubmittingProduct}>Cancelar</button>
                  <button type="submit" className="inventory-btn-submit" disabled={isSubmittingProduct}>
                    {isSubmittingProduct ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default Inventory;
