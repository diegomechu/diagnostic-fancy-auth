import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from '../components/Button'

function Home() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const calculateAge = (birthdate) => {
    if (!birthdate) return ''
    const today = new Date()
    const birth = new Date(birthdate)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    return age
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent-light to-accent-medium">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-primary-dark">Fancy Auth</h1>
            </div>
            <div className="flex items-center">
              <Button
                onClick={handleLogout}
                className="ml-4 w-auto"
              >
                Cerrar sesión
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h2 className="text-2xl font-bold text-primary-dark mb-6">
                ¡Bienvenido, {user?.username}!
              </h2>
              
              <div className="space-y-4">
                <div className="border-b border-accent-dark pb-4">
                  <h3 className="text-sm font-medium text-primary-medium">Información del usuario</h3>
                  <dl className="mt-2 space-y-2">
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-primary-medium">Usuario:</dt>
                      <dd className="text-sm text-primary-dark">{user?.username}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-primary-medium">Email:</dt>
                      <dd className="text-sm text-primary-dark">{user?.email}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm font-medium text-primary-medium">Apellido:</dt>
                      <dd className="text-sm text-primary-dark">{user?.lastname}</dd>
                    </div>
                    {user?.birthdate && (
                      <>
                        <div className="flex justify-between">
                          <dt className="text-sm font-medium text-primary-medium">Fecha de nacimiento:</dt>
                          <dd className="text-sm text-primary-dark">{formatDate(user.birthdate)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-sm font-medium text-primary-medium">Edad:</dt>
                          <dd className="text-sm text-primary-dark">{calculateAge(user.birthdate)} años</dd>
                        </div>
                      </>
                    )}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Home

