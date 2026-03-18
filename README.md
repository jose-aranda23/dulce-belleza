# Plataforma E-Commerce

## Descripción

Plataforma web de comercio electrónico con integración de WhatsApp, chat en vivo y optimización SEO completa.

## Requisitos Previos

- Node.js (v14 o superior)
- MariaDB (v10 o superior)
- npm o yarn

## Estructura del Proyecto

```
/frontend           # Frontend (HTML, CSS, JS)
/backend            # Backend (Node.js + Express)
/database          # Scripts de base de datos
/public            # Archivos públicos
/uploads           # Imágenes de productos
```

## Instalación

### 1. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 2. Configurar la base de datos

1. Asegúrate de tener MariaDB instalado y ejecutándose
2. Crea la base de datos:

```bash
mysql -u root -p < database/schema.sql
```

O importa el archivo `database/schema.sql` desde phpMyAdmin o cualquier cliente de MariaDB.

### 3. Configurar variables de entorno

Edita el archivo `.env` en la carpeta `backend/`:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=ecommerce_db
JWT_SECRET=tu_secreto_jwt
WHATSAPP_NUMBER=5491112345678
SITE_URL=http://localhost:3000
```

### 4. Iniciar el servidor

```bash
cd backend
npm start
```

El servidor se ejecutará en: http://localhost:3000

## Credenciales de Administrador

Por defecto, se crea un usuario administrador:

- **Correo:** admin@admin.com
- **Contraseña:** admin123

**IMPORTANTE:** Cambia la contraseña después del primer login.

## Características

### Frontend Público
- Página de inicio con productos destacados y nuevos
- Catálogo de productos con filtros por categoría
- Búsqueda de productos
- Página individual de producto con reseñas
- Blog integrado para SEO
- Formulario de contacto
- Chat flotante para atención al cliente
- Diseño responsive (móvil, tablet, desktop)

### Panel de Administración
- Login seguro con JWT
- CRUD completo de productos
- Gestión de categorías
- Ver mensajes de contacto
- Moderación de reseñas

### Integraciones
- WhatsApp para compras
- Chat en vivo

### SEO
- Meta tags optimizados
- Open Graph
- Schema Markup
- sitemap.xml
- robots.txt
- URLs amigables

## Cómo Agregar Productos

1. Accede al panel de admin: http://localhost:3000/admin
2. Inicia sesión con tus credenciales
3. Ve a "Productos" > "Nuevo Producto"
4. Completa los datos:
   - Nombre
   - Descripción
   - Precio
   - Categoría
   - Nombre de imagen (debe estar en /uploads/)
   - Opciones: destacado, nuevo
5. Guarda el producto

### Agregar Imágenes

Las imágenes de productos deben colocarse en:
```
backend/uploads/
```

Ejemplo: Si pones una imagen llamada "producto1.jpg" en esa carpeta, en el campo "imagen" del producto debes escribir: `producto1.jpg`

## Despliegue en Producción

### Usando PM2

```bash
cd backend
npm install -g pm2
pm2 start server.js --name ecommerce
```

### Usando Nginx como proxy reverso

```nginx
server {
    listen 80;
    server_name tutienda.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Variables para Producción

Asegúrate de cambiar en `.env`:
- `NODE_ENV=production`
- `JWT_SECRET` a un valor seguro
- `DB_PASSWORD` a la contraseña de producción

## Tecnologías Utilizadas

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Node.js, Express
- **Base de datos:** MariaDB
- **Autenticación:** JWT + bcrypt
- **Subida de archivos:** Multer

## Licencia

MIT
