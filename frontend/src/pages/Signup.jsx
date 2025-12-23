import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from '../components/Button'
import Input from '../components/Input'

function Signup() {
  const navigate = useNavigate()
  const { signup } = useAuth()
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    lastname: '',
    birthdate: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await signup(formData)
    setLoading(false)

    if (result.success) {
      navigate('/home')
    } else {
      setError(result.error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent-light to-accent-medium flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-primary-dark">
            Crear una cuenta
          </h2>
          <p className="mt-2 text-center text-sm text-primary-medium">
            O{' '}
            <Link
              to="/login"
              className="font-medium text-primary-dark hover:text-primary-medium"
            >
              inicia sesión si ya tienes una cuenta
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
          <div className="space-y-4">
            <Input
              id="username"
              name="username"
              type="text"
              label="Usuario"
              value={formData.username}
              onChange={handleChange}
              placeholder="Nombre de usuario"
              required
            />
            <Input
              id="email"
              name="email"
              type="email"
              label="Email"
              value={formData.email}
              onChange={handleChange}
              placeholder="tu@email.com"
              required
            />
            <Input
              id="lastname"
              name="lastname"
              type="text"
              label="Apellido"
              value={formData.lastname}
              onChange={handleChange}
              placeholder="Apellido"
              required
            />
            <Input
              id="birthdate"
              name="birthdate"
              type="date"
              label="Fecha de Nacimiento"
              value={formData.birthdate}
              onChange={handleChange}
              required
            />
            <Input
              id="password"
              name="password"
              type="password"
              label="Contraseña"
              value={formData.password}
              onChange={handleChange}
              placeholder="Contraseña"
              required
            />
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              label="Confirmar Contraseña"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirma tu contraseña"
              required
            />
          </div>

          <div>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creando cuenta...' : 'Registrarse'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Signup

