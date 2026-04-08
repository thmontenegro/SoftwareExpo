function Dashboard() {
  return (
    <main
      style={{
        position: 'fixed',
        inset: 0,
        background: 'linear-gradient(to bottom, #00bfa0, #000476)',
        display: 'flex',
      }}
    >
      <nav
        style={{
          width: '240px',
          height: '100%',
          padding: 0,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            backgroundColor: '#ffffff',
            height: '100%',
            padding: '16px 12px',
            boxSizing: 'border-box',
          }}
        >
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            <li>
              <button type="button">inicio</button>
            </li>
            <li>
              <button type="button">inventario</button>
            </li>
            <li>
              <button type="button">proveedores</button>
            </li>
            <li>
              <button type="button">ventas</button>
            </li>
            <li>
              <button type="button">perfil</button>
            </li>
            <li>-</li>
            <li>
              <button type="button">configuracion</button>
            </li>
            <li>
              <button type="button">ayuda</button>
            </li>
          </ul>
        </div>
      </nav>
    </main>
  )
}

export default Dashboard
