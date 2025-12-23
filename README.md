# Fancy Auth

Sistema de autenticación desarrollado con Node.js, Express, MySQL, Prisma ORM, React + Vite y Tailwind CSS.

## 📋 Requisitos Previos

- Node.js (v18 o superior)
- MySQL (v8 o superior)
- npm o yarn

## 🚀 Clonar el Repositorio

```bash
git clone <url-del-repositorio>
cd diagnostic-fancy-login
```

## 📁 Estructura del Proyecto

```
diagnostic-fancy-login/
├── api/                    # Backend (Node.js + Express)
│   ├── controllers/        # Controladores de autenticación
│   ├── routes/            # Rutas de la API
│   ├── utils/             # Utilidades (Prisma, usuarios, blacklist)
│   └── server.js          # Servidor Express
├── frontend/              # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/    # Componentes reutilizables (Button, Input)
│   │   ├── pages/         # Páginas (Signup, Login, Home)
│   │   ├── context/       # Context de autenticación
│   │   └── App.jsx        # Componente principal
│   └── package.json
├── prisma/                # Configuración de Prisma
│   └── schema.prisma      # Schema de la base de datos
└── package.json           # Dependencias del backend
```

## ⚙️ Configuración

### 1. Instalar Dependencias del Backend

En la raíz del proyecto:

```bash
npm install
```

### 2. Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
PORT=3000
JWT_SECRET=tu-clave-secreta-super-segura-cambia-esto-en-produccion
DATABASE_URL="mysql://usuario:contraseña@localhost:3306/fancy_auth"
```

**Reemplaza:**
- `usuario`: Tu usuario de MySQL (ej: `root` o `Diego`)
- `contraseña`: Tu contraseña de MySQL
- `fancy_auth`: Nombre de tu base de datos

### 3. Configurar la Base de Datos

#### Crear la base de datos en MySQL:

```sql
CREATE DATABASE fancy_auth;
```

#### Generar el cliente de Prisma:

```bash
npm run prisma:generate
```

#### Ejecutar las migraciones:

```bash
npm run prisma:migrate
```

Esto creará automáticamente la tabla `users` en tu base de datos.

### 4. Instalar Dependencias del Frontend

```bash
cd frontend
npm install
cd ..
```

## 🏃 Ejecutar los Servicios

### Backend (API)

En la raíz del proyecto:

```bash
# Modo desarrollo (con auto-reload)
npm run dev

# Modo producción
npm start
```

El servidor backend estará disponible en `http://localhost:3000`

### Frontend

En una terminal separada, desde la carpeta `frontend`:

```bash
cd frontend
npm run dev
```

El servidor frontend estará disponible en `http://localhost:5173`

**Nota:** Asegúrate de tener ambos servicios corriendo simultáneamente para que la aplicación funcione correctamente.

## 📡 Endpoints de la API

### POST `/auth/signup`

Registrar un nuevo usuario.

**Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "miPassword123",
  "confirmPassword": "miPassword123",
  "lastname": "Doe",
  "birthdate": "1990-05-15"
}
```

### POST `/auth/login`

Iniciar sesión.

**Body:**
```json
{
  "email": "john@example.com",
  "password": "miPassword123"
}
```

### POST `/auth/logout`

Cerrar sesión.

**Headers:**
```
Authorization: Bearer <token>
```

### GET `/health`

Health check del servidor.

## 🎨 Frontend

### Tecnologías

- **React** + **Vite**
- **Tailwind CSS** (solo colores específicos: #4F345A, #5D4E6D, #8FA998, #9CBFA7, #C9F299)
- **React Router** para navegación
- **Axios** para peticiones HTTP

### Componentes Reutilizables

- `Button`: Componente de botón reutilizable
- `Input`: Componente de campo de texto reutilizable

### Vistas

- `/login` - Página de inicio de sesión
- `/signup` - Página de registro
- `/home` - Página de bienvenida (protegida)

## 🔒 Características de Seguridad

- Passwords hasheados con bcrypt
- Tokens JWT con expiración de 24 horas
- Blacklist de tokens en logout
- Validación de edad (solo usuarios mayores de 18 años)
- Protección de rutas (usuarios no autenticados no pueden acceder a `/home`)

## 📝 Comandos Útiles

### Backend

```bash
npm run dev              # Iniciar servidor en modo desarrollo
npm start               # Iniciar servidor en modo producción
npm run prisma:generate # Generar cliente de Prisma
npm run prisma:migrate  # Ejecutar migraciones de base de datos
npm run prisma:studio   # Abrir Prisma Studio (GUI de la BD)
```

### Frontend

```bash
npm run dev          # Iniciar servidor de desarrollo
npm run build        # Compilar para producción
npm run preview      # Previsualizar build de producción
```

## 🐛 Solución de Problemas

### Error de conexión a MySQL

- Verifica que MySQL esté corriendo
- Confirma que las credenciales en `.env` sean correctas
- Asegúrate de que la base de datos `fancy_auth` exista

### Error de CORS

- Verifica que el backend esté corriendo en el puerto 3000
- Confirma que el frontend use el proxy configurado en `vite.config.js`

### Error de migraciones

- Asegúrate de tener permisos en MySQL
- Verifica que el usuario tenga privilegios para crear tablas

## 📄 Licencia

ISC
