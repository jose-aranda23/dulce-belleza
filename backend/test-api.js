const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
const API_URL = `${BASE_URL}/api`;

let token = null;
let testResults = [];

function log(message, type = 'info') {
    const prefix = {
        'success': '✓',
        'error': '✗',
        'info': '→'
    }[type] || '→';
    console.log(`${prefix} ${message}`);
    testResults.push({ message, type });
}

async function testAuth() {
    log('=== AUTENTICACIÓN ===', 'info');
    
    try {
        const res = await axios.post(`${API_URL}/auth/login`, {
            correo: 'admin@admin.com',
            contraseña: 'admin123'
        });
        token = res.data.token;
        log('Login exitoso', 'success');
        return true;
    } catch (error) {
        log(`Login fallido: ${error.response?.data?.error || error.message}`, 'error');
        return false;
    }
}

async function testProductos() {
    log('\n=== PRODUCTOS ===', 'info');
    
    try {
        const res = await axios.get(`${API_URL}/productos`);
        log(`GET /productos - Status: ${res.status}, Productos: ${res.data.length}`, 'success');
    } catch (error) {
        log(`GET /productos - Error: ${error.message}`, 'error');
    }
    
    try {
        const res = await axios.get(`${API_URL}/productos/destacados`);
        log(`GET /productos/destacados - Status: ${res.status}`, 'success');
    } catch (error) {
        log(`GET /productos/destacados - Error: ${error.message}`, 'error');
    }
    
    try {
        const res = await axios.get(`${API_URL}/productos/nuevos`);
        log(`GET /productos/nuevos - Status: ${res.status}`, 'success');
    } catch (error) {
        log(`GET /productos/nuevos - Error: ${error.message}`, 'error');
    }
    
    try {
        const res = await axios.get(`${API_URL}/productos/buscar?q=phone`);
        log(`GET /productos/buscar - Status: ${res.status}`, 'success');
    } catch (error) {
        log(`GET /productos/buscar - Error: ${error.message}`, 'error');
    }
}

async function testCategorias() {
    log('\n=== CATEGORÍAS ===', 'info');
    
    try {
        const res = await axios.get(`${API_URL}/categorias`);
        log(`GET /categorias - Status: ${res.status}, Categorías: ${res.data.length}`, 'success');
    } catch (error) {
        log(`GET /categorias - Error: ${error.message}`, 'error');
    }
    
    if (token) {
        try {
            const res = await axios.get(`${API_URL}/categorias/todos`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            log(`GET /categorias/todos - Status: ${res.status}`, 'success');
        } catch (error) {
            log(`GET /categorias/todos - Error: ${error.message}`, 'error');
        }
    }
}

async function testMensajes() {
    log('\n=== MENSAJES ===', 'info');
    
    try {
        const res = await axios.post(`${API_URL}/mensajes`, {
            nombre_cliente: 'Test User',
            correo_cliente: 'test@test.com',
            mensaje: 'Este es un mensaje de prueba'
        });
        log(`POST /mensajes - Status: ${res.status}`, 'success');
    } catch (error) {
        log(`POST /mensajes - Error: ${error.message}`, 'error');
    }
    
    if (token) {
        try {
            const res = await axios.get(`${API_URL}/mensajes`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            log(`GET /mensajes (auth) - Status: ${res.status}, Mensajes: ${res.data.length}`, 'success');
        } catch (error) {
            log(`GET /mensajes - Error: ${error.message}`, 'error');
        }
        
        try {
            const res = await axios.get(`${API_URL}/mensajes/sin-leer`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            log(`GET /mensajes/sin-leer - Status: ${res.status}`, 'success');
        } catch (error) {
            log(`GET /mensajes/sin-leer - Error: ${error.message}`, 'error');
        }
    }
}

async function testResenas() {
    log('\n=== RESEÑAS ===', 'info');
    
    try {
        const res = await axios.get(`${API_URL}/resenas`);
        log(`GET /resenas - Status: ${res.status}, Reseñas: ${res.data.length}`, 'success');
    } catch (error) {
        log(`GET /resenas - Error: ${error.message}`, 'error');
    }
    
    if (token) {
        try {
            const res = await axios.get(`${API_URL}/resenas/todos`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            log(`GET /resenas/todos - Status: ${res.status}`, 'success');
        } catch (error) {
            log(`GET /resenas/todos - Error: ${error.message}`, 'error');
        }
    }
}

async function testProtectedRoutes() {
    log('\n=== RUTAS PROTEGIDAS (SIN AUTH) ===', 'info');
    
    const protectedRoutes = [
        '/mensajes',
        '/mensajes/sin-leer',
        '/categorias/todos',
        '/resenas/todos'
    ];
    
    for (const route of protectedRoutes) {
        try {
            await axios.get(`${API_URL}${route}`);
            log(`GET ${route} - Debería requerir auth pero funciona`, 'error');
        } catch (error) {
            if (error.response?.status === 401) {
                log(`GET ${route} - Correctamente protegido (401)`, 'success');
            } else {
                log(`GET ${route} - Error: ${error.message}`, 'error');
            }
        }
    }
}

async function testFrontend() {
    log('\n=== FRONTEND ===', 'info');
    
    const pages = [
        '/',
        '/tienda',
        '/categorias',
        '/contacto',
        '/admin',
        '/admin/dashboard'
    ];
    
    for (const page of pages) {
        try {
            const res = await axios.get(`${BASE_URL}${page}`);
            log(`GET ${page} - Status: ${res.status}`, 'success');
        } catch (error) {
            log(`GET ${page} - Error: ${error.message}`, 'error');
        }
    }
}

async function testUpload() {
    log('\n=== SUBIDA DE IMÁGENES ===', 'info');
    
    if (!token) {
        log('Sin token, omitiendo test de upload', 'info');
        return;
    }
    
    const fs = require('fs');
    const path = require('path');
    
    const testImagePath = path.join(__dirname, 'uploads', 'test-image.txt');
    fs.writeFileSync(testImagePath, 'test');
    
    try {
        const FormData = require('form-data');
        const form = new FormData();
        form.append('imagen', fs.createReadStream(testImagePath));
        
        const res = await axios.post(`${API_URL}/productos/upload`, form, {
            headers: { 
                Authorization: `Bearer ${token}`,
                ...form.getHeaders()
            }
        });
        log(`POST /productos/upload - Status: ${res.status}`, 'success');
        log(`   Archivo subido: ${res.data.filename}`, 'success');
    } catch (error) {
        log(`POST /productos/upload - Error: ${error.response?.data?.error || error.message}`, 'error');
    } finally {
        if (fs.existsSync(testImagePath)) {
            fs.unlinkSync(testImagePath);
        }
    }
}

async function runTests() {
    console.log('\n🧪 INICIANDO VERIFICACIÓN DE PLATAFORMA E-COMMERCE\n');
    console.log('='.repeat(50));
    
    const authOk = await testAuth();
    if (!authOk) {
        log('\n❌ No se puede continuar sin autenticación', 'error');
        process.exit(1);
    }
    
    await testProductos();
    await testCategorias();
    await testMensajes();
    await testResenas();
    await testProtectedRoutes();
    await testFrontend();
    await testUpload();
    
    log('\n' + '='.repeat(50), 'info');
    const successCount = testResults.filter(r => r.type === 'success').length;
    const errorCount = testResults.filter(r => r.type === 'error').length;
    
    console.log(`\n📊 RESUMEN:`);
    console.log(`   ✓ Exitosos: ${successCount}`);
    console.log(`   ✗ Errores: ${errorCount}`);
    console.log(`   → Total: ${testResults.length}`);
    
    if (errorCount > 0) {
        console.log('\n❌ Verificación completed con errores');
        process.exit(1);
    } else {
        console.log('\n✅ Verificación completada exitosamente');
    }
}

runTests();
