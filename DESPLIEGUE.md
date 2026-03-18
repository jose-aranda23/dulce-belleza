# GUÍA DE DESPLIEGUE A PRODUCCIÓN

## Opción 1: Render (Gratuito)

### Paso 1: Subir código a GitHub
1. Crea un repositorio en GitHub
2. Sube los archivos del proyecto:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/tu-usuario/tu-repo.git
   git push -u origin main
   ```

### Paso 2: Crear Base de Datos en Render
1. Ve a https://dashboard.render.com
2. Crea una cuenta nueva
3. Click "New +" > "PostgreSQL"
4. Configura:
   - Name: ecommerce-db
   - User: postgres
   - Database: ecommerce_db
5. Copia las credenciales (Internal Database URL)

### Paso 3: Crear Web Service
1. En Render dashboard: "New +" > "Web Service"
2. Conecta tu repositorio de GitHub
3. Configura:
   - Name: dulce-belleza
   - Root Directory: backend
   - Build Command: (vacío)
   - Start Command: node server.js
4. En "Environment Variables" agrega:
   - NODE_ENV=production
   - DB_HOST= (de tu PostgreSQL)
   - DB_USER=postgres
   - DB_PASSWORD= (de tu PostgreSQL)
   - DB_NAME=ecommerce_db
   - JWT_SECRET= (genera una clave segura)
   - SITE_URL=https://tu-app.onrender.com
   - FACEBOOK_PAGE_ID=1028619563665740
   - FACEBOOK_ACCESS_TOKEN= (tu token)
   - FACEBOOK_APP_ID=1642447343435412
   - FACEBOOK_APP_SECRET= (tu secret)
   - WHATSAPP_NUMBER=573237476288

### Paso 4: Ejecutar Schema
1. Ve a "PSQL Shell" en PostgreSQL de Render
2. Copia el contenido de database/schema.sql y ejecútalo

---

## Opción 2: Railway (Alternativa)

1. Ve a https://railway.app
2. Crea cuenta con GitHub
3. "New Project" > "Deploy from GitHub repo"
4. Agrega las variables de entorno en "Variables"
5. Railway detecta automáticamente Node.js

---

## Configuración SSL/HTTPS
- Render lo hace automáticamente
- Para dominio propio: Settings > Custom Domains

## Verificar funcionamiento
- Accede a: https://tu-app.onrender.com
- Prueba el admin: /admin
- Login: admin@admin.com / admin123

---

## Mantenimiento del token de Facebook
El sistema renueva automáticamente el token cada 24 horas.
Si falla, genera uno nuevo manualmente y actualiza en Render.
