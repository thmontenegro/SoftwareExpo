import { Link, useNavigate } from 'react-router-dom'

function Login() {
  const navigate = useNavigate()

  const handleSubmit = (event) => {
    event.preventDefault()
    navigate('/dashboard')
  }

  return (
    <section>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="login-email">Email</label>
        <input id="login-email" type="email" placeholder="you@example.com" />

        <label htmlFor="login-password">Password</label>
        <input id="login-password" type="password" placeholder="••••••••" />

        <button type="submit">Sign in</button>
      </form>

      <p>
        Need an account? <Link to="/register">Go to register</Link>
      </p>
    </section>
  )
}

export default Login
