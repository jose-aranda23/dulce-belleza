/* ============================================
   WHATSAPP WIDGET - DULCE BELLEZA
   Chat automatizado con Quick Replies
   ============================================ */

const WHATSAPP_CONFIG = {
    defaultMessage: 'Hola! Necesito información sobre',
    quickReplies: [
        { label: '📦 Consultar producto', text: 'Hola! Quiero consultar un producto' },
        { label: 'ℹ️ Información', text: 'Hola! Necesito información general' },
        { label: '🛒 Hacer pedido', text: 'Hola! Quiero hacer un pedido' },
        { label: '📞 Hablar con alguien', text: 'Hola! Quiero que me contacten' }
    ]
};

async function initWhatsAppWidget() {
    try {
        const res = await fetch('/api/config');
        const configData = await res.json();
        const whatsappBtn = document.getElementById('whatsappBtn');
        
        if (whatsappBtn && configData.whatsapp) {
            const phoneNumber = configData.whatsapp.replace(/\D/g, '');
            
            const defaultMsg = encodeURIComponent(`${WHATSAPP_CONFIG.defaultMessage} sus productos`);
            whatsappBtn.href = `https://wa.me/${phoneNumber}?text=${defaultMsg}`;
            
            if (configData.whatsappWelcome) {
                whatsappBtn.title = configData.whatsappWelcome;
            }
        }
        
        initQuickReplies();
    } catch (e) {
        console.log('WhatsApp Widget: Usando configuración local');
        const whatsappBtn = document.getElementById('whatsappBtn');
        if (whatsappBtn) {
            const defaultMsg = encodeURIComponent(WHATSAPP_CONFIG.defaultMessage);
            const localConfig = await getLocalConfig();
            if (localConfig.whatsapp) {
                const phone = localConfig.whatsapp.replace(/\D/g, '');
                whatsappBtn.href = `https://wa.me/${phone}?text=${defaultMsg}`;
            }
        }
        initQuickReplies();
    }
}

function getLocalConfig() {
    if (typeof TIENDA_CONFIG !== 'undefined') {
        return TIENDA_CONFIG;
    }
    return { whatsapp: '573244000948' };
}

function initQuickReplies() {
    const qrContainer = document.getElementById('quickReplies');
    if (!qrContainer) return;
    
    const config = typeof config !== 'undefined' ? config : getLocalConfig();
    const phoneNumber = config.whatsapp ? config.whatsapp.replace(/\D/g, '') : '';
    
    if (!phoneNumber) return;
    
    qrContainer.innerHTML = WHATSAPP_CONFIG.quickReplies.map(qr => {
        const text = encodeURIComponent(qr.text);
        return `<a href="https://wa.me/${phoneNumber}?text=${text}" 
                     class="qr-btn" 
                     onclick="trackWhatsAppQR('${qr.text}')"
                     target="_blank">${qr.label}</a>`;
    }).join('');
}

function trackWhatsAppQR(quickReplyText) {
    if (typeof Marketing !== 'undefined') {
        Marketing.trackEvent('Contact', {
            method: 'whatsapp_quick_reply',
            quick_reply: quickReplyText
        });
    } else if (typeof fbq !== 'undefined') {
        fbq('track', 'Contact', {
            method: 'whatsapp_quick_reply'
        });
    }
    
    if (typeof gtag !== 'undefined') {
        gtag('event', 'whatsapp_click', {
            method: 'quick_reply',
            text: quickReplyText
        });
    }
}

function openWhatsAppQuickReply(text) {
    const config = typeof config !== 'undefined' ? config : getLocalConfig();
    const phoneNumber = config.whatsapp ? config.whatsapp.replace(/\D/g, '') : '';
    const message = encodeURIComponent(text);
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWhatsAppWidget);
} else {
    initWhatsAppWidget();
}