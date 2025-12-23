# Guía de Configuración de MySQL con Prisma

## Paso 1: Instalar MySQL

### Opción A: MySQL Community Server (Recomendado)

1. Descarga MySQL desde: https://dev.mysql.com/downloads/mysql/
2. Ejecuta el instalador
3. Durante la instalación:
   - Elige "Developer Default" o "Server only"
   - Configura una contraseña para el usuario `root`
   - **¡IMPORTANTE! Anota esta contraseña, la necesitarás**

### Opción B: XAMPP (Más fácil para principiantes)

1. Descarga XAMPP desde: https://www.apachefriends.org/
2. Instala XAMPP
3. Abre el Panel de Control de XAMPP
4. Haz clic en "Start" junto a MySQL
5. El usuario por defecto es `root` sin contraseña (o configúrala)

## Paso 2: Crear la Base de Datos

### Opción A: Usando MySQL Command Line

1. Abre MySQL Command Line Client o Terminal
2. Ingresa tu contraseña cuando te la pida
3. Ejecuta:

```sql
CREATE DATABASE fancy_auth;
```

### Opción B: Usando phpMyAdmin (si usas XAMPP)

1. Abre: http://localhost/phpmyadmin
2. Haz clic en "New" (Nueva base de datos)
3. Nombre: `fancy_auth`
4. Collation: `utf8mb4_unicode_ci`
5. Haz clic en "Create"

### Opción C: Prisma lo crea automáticamente

Si no creas la base de datos manualmente, Prisma puede intentar crearla durante la migración.

## Paso 3: Configurar el archivo .env

1. En la raíz del proyecto, crea un archivo llamado `.env`

2. Copia y pega este contenido, ajustando según tu configuración:

```env
# Puerto del servidor
PORT=3000

# Clave secreta para JWT (cambia esto por una clave segura)
JWT_SECRET=tu-clave-secreta-super-segura-cambia-esto-en-produccion

# URL de conexión a MySQL
# Formato: mysql://usuario:contraseña@localhost:puerto/nombre_base_datos
DATABASE_URL="mysql://root:tu_contraseña@localhost:3306/fancy_auth"
```

**Ejemplos de DATABASE_URL:**

Si tu usuario es `root` y contraseña es `mipassword123`:
```env
DATABASE_URL="mysql://root:mipassword123@localhost:3306/fancy_auth"
```

Si tu usuario es `root` y NO tienes contraseña (XAMPP por defecto):
```env
DATABASE_URL="mysql://root:@localhost:3306/fancy_auth"
```

Si tu usuario es diferente:
```env
DATABASE_URL="mysql://mi_usuario:mi_contraseña@localhost:3306/fancy_auth"
```

## Paso 4: Instalar Dependencias

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
npm install
```

## Paso 5: Generar el Cliente de Prisma

```bash
npm run prisma:generate
```

Este comando genera el código TypeScript/JavaScript necesario para interactuar con la base de datos.

## Paso 6: Crear las Tablas (Migración)

```bash
npm run prisma:migrate
```

Este comando:
- Crea las tablas en tu base de datos MySQL
- Crea un archivo de migración en `prisma/migrations/`
- Si la base de datos no existe, intentará crearla (dependiendo de permisos)

**Durante la migración te pedirá un nombre para la migración**, puedes escribir: `init` o `create_users_table`

## Paso 7: Verificar la Conexión

Si todo salió bien, puedes:

1. **Ver las tablas creadas en MySQL:**
   - Abre MySQL Command Line o phpMyAdmin
   - Deberías ver una tabla llamada `users`

2. **O usar Prisma Studio (interfaz gráfica):**
   ```bash
   npm run prisma:studio
   ```
   Esto abrirá una interfaz web en http://localhost:5555 donde puedes ver y editar datos.

## Paso 8: Iniciar el Servidor

```bash
npm run dev
```

El servidor debería iniciar sin errores. Si ves algún error relacionado con la base de datos, revisa:

1. ✅ MySQL está corriendo
2. ✅ El archivo `.env` existe y tiene la configuración correcta
3. ✅ La base de datos `fancy_auth` existe
4. ✅ El usuario y contraseña en `DATABASE_URL` son correctos

## Solución de Problemas Comunes

### Error: "Can't connect to MySQL server"

- Verifica que MySQL esté corriendo
- Verifica que el puerto sea 3306 (puerto por defecto)
- Intenta cambiar `localhost` por `127.0.0.1` en DATABASE_URL

### Error: "Access denied for user"

- Verifica que el usuario y contraseña en `.env` sean correctos
- Prueba conectarte manualmente con MySQL Command Line

### Error: "Unknown database 'fancy_auth'"

- Crea la base de datos manualmente (ver Paso 2)
- O verifica que el usuario tenga permisos para crear bases de datos

### Error: "P1001: Can't reach database server"

- Verifica que MySQL esté corriendo
- Verifica el firewall no esté bloqueando el puerto 3306

## ¡Listo!

Una vez completados estos pasos, tu aplicación estará conectada a MySQL y podrás guardar usuarios en la base de datos.

