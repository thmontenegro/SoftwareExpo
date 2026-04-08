import { Link, useNavigate } from 'react-router-dom'

function Register() {
  const navigate = useNavigate()

  const handleSubmit = (event) => {
    event.preventDefault()
    navigate('/login')
  }

  return (
    <section>
      <h1>Register</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="register-name">Name</label>
        <input id="register-name" type="text" placeholder="Your name" />

        <label htmlFor="register-email">Email</label>
        <input id="register-email" type="email" placeholder="you@example.com" />

        <label htmlFor="register-password">Password</label>
        <input id="register-password" type="password" placeholder="••••••••" />

        <button type="submit">Create account</button>
      </form>

      <p>
        Already have an account? <Link to="/login">Go to login</Link>
      </p>
    </section>
  )
}

export default Register
