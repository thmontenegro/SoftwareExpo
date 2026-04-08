import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { Dashboard, Login, Register } from './routes'

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <section>
            <h1>Welcome to Kosmos</h1>
            <div>
              <Link to="/login">
                <button type="button">Login</button>
              </Link>
              <Link to="/register">
                <button type="button">Register</button>
              </Link>
              <Link to="/dashboard">
                <button type="button">Dashboard</button>
              </Link>
            </div>
          </section>
        }
      />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Navigate to="/dashboard/inicio" replace />} />
      <Route path="/dashboard/:section" element={<Dashboard />} />
    </Routes>
  )
}

export default App
