require('dotenv').config();

const facebookService = require('./services/facebook');

function log(message, type = 'info') {
    const prefix = {
        'success': '✓',
        'error': '✗',
        'info': '→'
    }[type] || '→';
    console.log(`${prefix} ${message}`);
}

async function runTests() {
    console.log('\n🧪 PRUEBAS DE PUBLICACIONES AUTOMÁTICAS EN FACEBOOK\n');
    console.log('='.repeat(50));
    
    log('=== 1. Verificar configuración ===', 'info');
    const isConfigured = facebookService.isConfigured();
    
    if (!isConfigured) {
        log('Facebook no configurado', 'error');
        log('Faltan FACEBOOK_PAGE_ID o FACEBOOK_ACCESS_TOKEN en .env', 'info');
        process.exit(1);
    }
    
    log('Facebook configurado correctamente', 'success');
    
    log('\n=== 2. Probar conexión con Graph API ===', 'info');
    const result = await facebookService.testConnection();
    if (result.success) {
        log(`✓ Conectado: ${result.message}`, 'success');
    } else {
        log(`✗ Error: ${result.message}`, 'error');
        process.exit(1);
    }
    
    log('\n=== 3. Obtener información de la página ===', 'info');
    const pageInfo = await facebookService.getPageInfo();
    if (pageInfo) {
        log(`Página: ${pageInfo.name}`, 'success');
        log(`ID: ${pageInfo.id}`, 'success');
        if (pageInfo.fan_count) {
            log(`Seguidores: ${pageInfo.fan_count}`, 'success');
        }
    } else {
        log('No se pudo obtener información de la página', 'error');
    }
    
    log('\n=== 4. Publicación de prueba (solo texto) ===', 'info');
    const testMessage = `🧪 Prueba automática de publicación\nFecha: ${new Date().toLocaleString()}`;
    const postResult = await facebookService.publishPost(testMessage, null, null);
    
    if (postResult && postResult.id) {
        log(`✓ Publicación exitosa`, 'success');
        log(`  ID: ${postResult.id}`, 'success');
    } else {
        log('✗ Falló la publicación', 'error');
    }
    
    log('\n=== 5. Simular publicación de producto ===', 'info');
    const mockProduct = {
        id: 999,
        nombre: 'Producto de Prueba Facebook',
        descripcion: 'Esta es una publicación de prueba automática',
        precio: 59900,
        imagen: null,
        destacado: true
    };
    
    const productResult = await facebookService.publishProduct(mockProduct);
    if (productResult && productResult.id) {
        log(`✓ Publicación de producto exitosa`, 'success');
        log(`  ID: ${productResult.id}`, 'success');
    } else {
        log('✗ Falló la publicación de producto', 'error');
    }
    
    console.log('\n' + '='.repeat(50));
    log('\n✅ RESUMEN: Todas las pruebas completadas', 'success');
    log('→ Revisa tu página de Facebook para ver las publicaciones', 'info');
}

runTests().catch(err => {
    console.error('Error:', err);
    process.exit(1);
});
