import { Link, useLocation } from 'react-router-dom'
import ayuda from '../assets/icons/ayuda.svg'
import ayudaFill from '../assets/icons/ayudaFill.svg'
import configuracion from '../assets/icons/configuracion.svg'
import configuracionFill from '../assets/icons/configuracionFill.svg'
import inicio from '../assets/icons/inicio.svg'
import inicioFill from '../assets/icons/inicioFill.svg'
import inventario from '../assets/icons/inventario.svg'
import inventarioFill from '../assets/icons/inventarioFill.svg'
import perfil from '../assets/icons/perfil.svg'
import perfilFill from '../assets/icons/perfilFill.svg'
import proveedores from '../assets/icons/proveedores.svg'
import proveedoresFill from '../assets/icons/proveedoresFill.svg'
import ventas from '../assets/icons/ventas.svg'
import ventasFill from '../assets/icons/ventasFill.svg'

const topItems = [
  { key: 'inicio', icon: inicio, iconFill: inicioFill, path: '/dashboard/inicio' },
  { key: 'inventario', icon: inventario, iconFill: inventarioFill, path: '/dashboard/inventario' },
  { key: 'proveedores', icon: proveedores, iconFill: proveedoresFill, path: '/dashboard/proveedores' },
  { key: 'ventas', icon: ventas, iconFill: ventasFill, path: '/dashboard/ventas' },
  { key: 'perfil', icon: perfil, iconFill: perfilFill, path: '/dashboard/perfil' },
]

const bottomItems = [
  {
    key: 'configuracion',
    icon: configuracion,
    iconFill: configuracionFill,
    path: '/dashboard/configuracion',
  },
  { key: 'ayuda', icon: ayuda, iconFill: ayudaFill, path: '/dashboard/ayuda' },
]

const formatLabel = (value) => value.charAt(0).toUpperCase() + value.slice(1)

function Dashboard() {
  const { pathname } = useLocation()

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
          width: '132px',
          height: '100%',
          padding: 0,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            backgroundColor: '#ffffff',
            height: '100%',
            padding: '34px 12px 56px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '36px',
            }}
          >
            <div
              style={{
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 700,
                fontSize: '42px',
                lineHeight: 1,
                color: '#000c78',
              }}
            >
              K.
            </div>

            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              {topItems.map((item) => {
                const isActive = pathname === item.path

                return (
                  <li key={item.key} style={{ display: 'flex', justifyContent: 'center' }}>
                    <Link
                      to={item.path}
                      aria-label={item.key}
                      style={{
                        textDecoration: 'none',
                        color: 'inherit',
                        padding: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <img
                        src={isActive ? item.iconFill : item.icon}
                        alt={item.key}
                        width="46"
                        height="46"
                      />
                      <span
                        style={{
                          fontSize: '12px',
                          textAlign: 'center',
                          fontFamily: 'Space Grotesk, sans-serif',
                          fontWeight: 400,
                          color: '#000c78',
                        }}
                      >
                        {formatLabel(item.key)}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          <div style={{ width: '100%', borderTop: '1px solid #d9d9d9' }}></div>

          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            {bottomItems.map((item) => {
              const isActive = pathname === item.path

              return (
                <li key={item.key} style={{ display: 'flex', justifyContent: 'center' }}>
                  <Link
                    to={item.path}
                    aria-label={item.key}
                    style={{
                      textDecoration: 'none',
                      color: 'inherit',
                      padding: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <img
                      src={isActive ? item.iconFill : item.icon}
                      alt={item.key}
                      width="46"
                      height="46"
                    />
                    <span
                      style={{
                        fontSize: '12px',
                        textAlign: 'center',
                        fontFamily: 'Space Grotesk, sans-serif',
                        fontWeight: 400,
                        color: '#000c78',
                      }}
                    >
                      {formatLabel(item.key)}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>
    </main>
  )
}

export default Dashboard
