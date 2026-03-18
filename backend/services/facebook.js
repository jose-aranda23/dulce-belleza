require('dotenv').config();

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const FACEBOOK_PAGE_ID = process.env.FACEBOOK_PAGE_ID || '';
const FACEBOOK_ACCESS_TOKEN = process.env.FACEBOOK_ACCESS_TOKEN || '';
const FACEBOOK_APP_ID = process.env.FACEBOOK_APP_ID || '';
const FACEBOOK_APP_SECRET = process.env.FACEBOOK_APP_SECRET || '';

const TOKEN_FILE = path.join(__dirname, 'facebook_token.json');

class FacebookService {
    constructor() {
        this.pageId = FACEBOOK_PAGE_ID;
        this.accessToken = FACEBOOK_ACCESS_TOKEN;
        this.appId = FACEBOOK_APP_ID;
        this.appSecret = FACEBOOK_APP_SECRET;
        this.graphUrl = 'https://graph.facebook.com/v18.0';
        this.tokenRenewalInterval = null;
        this.loadStoredToken();
    }

    loadStoredToken() {
        try {
            if (fs.existsSync(TOKEN_FILE)) {
                const data = JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8'));
                this.accessToken = data.access_token || this.accessToken;
                this.tokenExpiry = data.expiry ? new Date(data.expiry) : null;
                console.log('Token cargado desde archivo:', this.tokenExpiry ? `Expira: ${this.tokenExpiry}` : 'Sin fecha de expiración');
            }
        } catch (error) {
            console.error('Error al cargar token guardado:', error.message);
        }
    }

    saveToken(accessToken, expiresIn) {
        try {
            const expiryDate = expiresIn ? new Date(Date.now() + expiresIn * 1000) : null;
            fs.writeFileSync(TOKEN_FILE, JSON.stringify({
                access_token: accessToken,
                expiry: expiryDate ? expiryDate.toISOString() : null,
                updatedAt: new Date().toISOString()
            }, null, 2));
            console.log('Token guardado exitosamente');
        } catch (error) {
            console.error('Error al guardar token:', error.message);
        }
    }

    isConfigured() {
        return this.pageId && this.accessToken;
    }

    async getLongLivedToken() {
        if (!this.accessToken || !this.appId || !this.appSecret) {
            console.log('Faltan credenciales para renovar token');
            return null;
        }

        try {
            const response = await axios.get(`${this.graphUrl}/oauth/access_token`, {
                params: {
                    grant_type: 'fb_exchange_token',
                    client_id: this.appId,
                    client_secret: this.appSecret,
                    fb_exchange_token: this.accessToken
                }
            });

            if (response.data.access_token) {
                this.accessToken = response.data.access_token;
                const expiresIn = response.data.expires_in || 5184000;
                this.saveToken(this.accessToken, expiresIn);
                console.log('Token de larga duración obtenido');
                return this.accessToken;
            }
        } catch (error) {
            console.error('Error al obtener token de larga duración:', error.response?.data || error.message);
            return null;
        }
    }

    async renewToken() {
        console.log('🔄 Renovando token de Facebook...');
        
        if (this.appId && this.appSecret) {
            await this.getLongLivedToken();
        }
        
        const testResult = await this.testConnection();
        if (testResult.success) {
            console.log('✅ Token válido, conexión exitosa');
        } else {
            console.log('⚠️ Token puede estar expirado, necesitas generar uno nuevo manualmente');
        }
    }

    startAutoRenewal(intervalHours = 24) {
        console.log(`🔄 Iniciando renovación automática de token cada ${intervalHours} horas`);
        
        this.renewToken();
        
        this.tokenRenewalInterval = setInterval(() => {
            this.renewToken();
        }, intervalHours * 60 * 60 * 1000);
    }

    stopAutoRenewal() {
        if (this.tokenRenewalInterval) {
            clearInterval(this.tokenRenewalInterval);
            this.tokenRenewalInterval = null;
            console.log('⏹️ Renovación automática detenida');
        }
    }

    async publishPost(message, imageUrl = null, link = null) {
        if (!this.isConfigured()) {
            console.log('Facebook no configurado - Saltando publicación');
            return null;
        }

        try {
            const postData = {
                message: message,
                access_token: this.accessToken
            };

            if (link) {
                postData.link = link;
            }

            if (imageUrl) {
                postData.url = imageUrl;
            }

            const response = await axios.post(
                `${this.graphUrl}/${this.pageId}/feed`,
                postData
            );

            console.log('Publicación exitosa en Facebook:', response.data.id);
            return response.data;
        } catch (error) {
            if (error.response?.data?.error?.code === 190) {
                console.log('Token expirado, intentando renovar...');
                await this.renewToken();
            }
            console.error('Error al publicar en Facebook:', error.response?.data || error.message);
            return null;
        }
    }

    async publishProduct(product) {
        if (!this.isConfigured()) {
            console.log('Facebook no configurado - Saltando publicación de producto');
            return null;
        }

        const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
        const productUrl = `${siteUrl}/producto/${product.id}`;
        const imageUrl = product.imagen ? `${siteUrl}/uploads/${product.imagen}` : null;

        const precioFormateado = new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP'
        }).format(product.precio);

        const message = `✨ ${product.nombre}\n\n${product.descripcion || 'Nuevo producto disponible'}\n\n💰 Precio: ${precioFormateado}\n\n🔥 ¡Ordénanos por WhatsApp!`;

        return this.publishPost(message, imageUrl, productUrl);
    }

    async publishNewProduct(product, categoriaNombre = '') {
        if (!this.isConfigured()) {
            console.log('Facebook no configurado');
            return null;
        }

        const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
        const productUrl = `${siteUrl}/producto/${product.id}`;
        
        let imageUrl = null;
        if (product.imagen) {
            imageUrl = `${siteUrl}/uploads/${product.imagen}`;
        }

        const precioFormateado = new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP'
        }).format(product.precio);

        let message = `🆕 NUEVO PRODUCTO\n\n`;
        message += `✨ *${product.nombre}*\n\n`;
        
        if (categoriaNombre) {
            message += `📁 Categoría: ${categoriaNombre}\n\n`;
        }
        
        if (product.descripcion) {
            message += `${product.descripcion.substring(0, 150)}${product.descripcion.length > 150 ? '...' : ''}\n\n`;
        }
        
        message += `💰 *PRECIO: ${precioFormateado}*\n\n`;
        
        if (product.destacado) {
            message += `⭐ *PRODUCTO DESTACADO*\n\n`;
        }
        
        message += `🔗 Ver más: ${productUrl}\n\n`;
        message += `💬 ¡Escríbenos por WhatsApp para ordenar!`;

        return this.publishPost(message, imageUrl, productUrl);
    }

    async getPageInfo() {
        if (!this.isConfigured()) {
            return null;
        }

        try {
            const response = await axios.get(
                `${this.graphUrl}/${this.pageId}`,
                {
                    params: {
                        fields: 'id,name,fan_count,picture',
                        access_token: this.accessToken
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Error al obtener info de página:', error.response?.data || error.message);
            return null;
        }
    }

    async testConnection() {
        if (!this.isConfigured()) {
            return { success: false, message: 'Facebook no configurado. Agrega FACEBOOK_PAGE_ID y FACEBOOK_ACCESS_TOKEN en .env' };
        }

        try {
            const pageInfo = await this.getPageInfo();
            if (pageInfo) {
                return { success: true, message: `Conectado a página: ${pageInfo.name}` };
            }
            return { success: false, message: 'No se pudo obtener información de la página' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }
}

module.exports = new FacebookService();
