const API_URL = '/api';

/* ============================================
   CONFIGURACIÓN DE LA TIENDA
   Cambia los valores aquí para personalizar tu tienda
   ============================================ */
const TIENDA_CONFIG = {
    nombre: 'Dulce Belleza',                    // Nombre de la tienda
    descripcion: 'Tu tienda online de confianza con los mejores productos.',
    email: 'dulcebelleza.ventas@gmail.com',           // Email de contacto
    telefono: '+57 3237476288',        // Teléfono de contacto
    direccion: 'Bogota, Colombia', // Dirección física
    whatsapp: '573237476288',             // Número de WhatsApp (sin +)
    facebook: 'https://www.facebook.com/profile.php?id=61582019309259',
    instagram: 'https://instagram.com/tutienda',
    twitter: 'https://twitter.com/tutienda',
    siteUrl: 'http://localhost:3000',
    anioFundacion: '2024',
    moneda: 'COP',                         // Código de moneda (COP = Pesos Colombianos)
    simboloMoneda: '$',                    // Símbolo de la moneda
    nombreMoneda: 'Pesos Colombianos'      // Nombre de la moneda
};
/* ============================================ */

let config = { ...TIENDA_CONFIG };

async function cargarConfiguracion() {
    try {
        const res = await fetch(`${API_URL}/config`);
        const configAPI = await res.json();
        config = {
            ...TIENDA_CONFIG,
            whatsapp: configAPI.whatsapp || TIENDA_CONFIG.whatsapp,
            siteUrl: configAPI.siteUrl || TIENDA_CONFIG.siteUrl
        };
    } catch (e) {
        console.log('Usando configuración local');
    }
    return config;
}

function getConfig() {
    return config;
}

function formatearPrecio(precio) {
    return `${config.simboloMoneda}${parseFloat(precio).toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}
