# Fancy Auth

Sistema de autenticación desarrollado con Node.js, Express, MySQL, Prisma ORM, Redis, React + Vite y Tailwind CSS.

## ⚡ Inicio Rápido

1. **Clonar el repositorio**
   ```bash
   git clone <url-del-repositorio>
   cd "Fancy Auth"
   ```

2. **Instalar dependencias**
   ```bash
   npm install              # Backend
   cd frontend && npm install && cd ..  # Frontend
   ```

3. **Configurar variables de entorno**
   - Crear archivo `.env` en la raíz con las variables necesarias (ver sección de configuración)

4. **Configurar base de datos**
   - Crear base de datos MySQL: `CREATE DATABASE fancy_auth;`
   - Ejecutar: `npm run prisma:generate && npm run prisma:migrate`

5. **Iniciar servicios**
   ```bash
   # Terminal 1 - Backend
   npm run dev
   
   # Terminal 2 - Frontend
   cd frontend && npm run dev
   ```

## 📋 Requisitos Previos

- Node.js (v18 o superior)
- MySQL (v8 o superior)
- Redis (v6 o superior)
- npm o yarn

## 🚀 Clonar el Repositorio

```bash
git clone <url-del-repositorio>
cd "Fancy Auth"
```

**Nota:** Reemplaza `<url-del-repositorio>` con la URL real de tu repositorio Git.

## 📁 Estructura del Proyecto

```
Fancy Auth/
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

Sigue estos pasos en orden para configurar el proyecto:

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
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

**Reemplaza:**
- `usuario`: Tu usuario de MySQL (ej: `root` o `Diego`)
- `contraseña`: Tu contraseña de MySQL
- `fancy_auth`: Nombre de tu base de datos
- `REDIS_PASSWORD`: Deja vacío si Redis no tiene contraseña, o agrega la contraseña si está configurada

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

### 4. Instalar y Configurar Redis

#### Windows:
Descarga Redis desde [Memurai](https://www.memurai.com/) o usa WSL2 con Redis.

#### macOS:
```bash
brew install redis
brew services start redis
```

#### Linux (Ubuntu/Debian):
```bash
sudo apt-get update
sudo apt-get install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

#### Verificar que Redis esté corriendo:
```bash
redis-cli ping
# Debería responder: PONG
```

**Nota:** Redis se usa para la blacklist de tokens JWT, permitiendo invalidar tokens de forma persistente incluso después de reiniciar el servidor.

### 5. Instalar Dependencias del Frontend

```bash
cd frontend
npm install
cd ..
```

## 🏃 Ejecutar los Servicios

**⚠️ Importante:** Antes de ejecutar los servicios, asegúrate de que:
- MySQL esté corriendo y la base de datos `fancy_auth` esté creada
- Redis esté corriendo (verifica con `redis-cli ping`)
- El archivo `.env` esté configurado correctamente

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
- Blacklist de tokens en logout usando Redis (persistente y distribuida)
- Validación de edad (solo usuarios mayores de 18 años)
- Protección de rutas (usuarios no autenticados no pueden acceder a `/home`)
- Middleware de autenticación que verifica tokens y blacklist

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

### Error de conexión a Redis

- Verifica que Redis esté corriendo: `redis-cli ping`
- Confirma que las variables `REDIS_HOST` y `REDIS_PORT` en `.env` sean correctas
- Si Redis tiene contraseña, asegúrate de configurar `REDIS_PASSWORD` en `.env`
- En Windows, verifica que el servicio de Redis esté iniciado

### Error de CORS

- Verifica que el backend esté corriendo en el puerto 3000
- Confirma que el frontend use el proxy configurado en `vite.config.js`

### Error de migraciones

- Asegúrate de tener permisos en MySQL
- Verifica que el usuario tenga privilegios para crear tablas

## 📄 Licencia

ISC
