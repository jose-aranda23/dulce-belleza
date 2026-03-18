/* ============================================
   MARKETING AUTOMATION - DULCE BELLEZA
   Facebook Pixel + Google Analytics 4
   ============================================ */

const MARKETING_CONFIG = {
    pixelId: '1316110575551987',
    gaId: 'G-K78MFSXQDG',
    debug: false
};

(function() {
    const style = document.createElement('style');
    style.textContent = `
        .marketing-widget { position: fixed; bottom: 20px; right: 20px; z-index: 9999; }
        .whatsapp-float { 
            width: 60px; height: 60px; background: #25D366; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font-size: 30px; box-shadow: 2px 2px 10px rgba(0,0,0,0.2);
            text-decoration: none; cursor: pointer; animation: pulse 2s infinite;
        }
        @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.1); } 100% { transform: scale(1); } }
    `;
    document.head.appendChild(style);
})();

!function(f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function() {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
}(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

fbq('init', MARKETING_CONFIG.pixelId);
fbq('track', 'PageView');

function gtag() {
    if (MARKETING_CONFIG.gaId) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push(arguments);
    }
}

if (MARKETING_CONFIG.gaId) {
    gtag('js', new Date());
    gtag('config', MARKETING_CONFIG.gaId);
    
    const gaScript = document.createElement('script');
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${MARKETING_CONFIG.gaId}`;
    gaScript.async = true;
    document.head.appendChild(gaScript);
}

function trackEvent(eventName, params) {
    if (MARKETING_CONFIG.debug) console.log('Track Event:', eventName, params);
    
    if (typeof fbq !== 'undefined') fbq('track', eventName, params);
    
    if (MARKETING_CONFIG.gaId && typeof gtag !== 'undefined') {
        gtag('event', eventName, params);
    }
}

function trackViewContent(productId, productName, price, currency = 'COP') {
    trackEvent('ViewContent', {
        content_ids: [productId],
        content_type: 'product',
        value: parseFloat(price),
        currency: currency,
        content_name: productName
    });
}

function trackAddToCart(productId, productName, price, currency = 'COP') {
    trackEvent('AddToCart', {
        content_ids: [productId],
        content_type: 'product',
        value: parseFloat(price),
        currency: currency,
        content_name: productName
    });
}

function trackInitiateCheckout(productIds, value, currency = 'COP') {
    trackEvent('InitiateCheckout', {
        content_ids: productIds,
        content_type: 'product',
        value: parseFloat(value),
        currency: currency
    });
}

function trackPurchase(orderId, value, currency = 'COP') {
    trackEvent('Purchase', {
        content_type: 'product',
        value: parseFloat(value),
        currency: currency,
        transaction_id: orderId
    });
}

function trackLead(source = 'website') {
    trackEvent('Lead', { source: source });
}

function trackContact(method = 'form') {
    trackEvent('Contact', { method: method });
}

function trackCompleteRegistration() {
    trackEvent('CompleteRegistration');
}

function trackSearch(searchTerm) {
    trackEvent('Search', { search_term: searchTerm });
}

function trackAddPaymentInfo(paymentMethod) {
    trackEvent('AddPaymentInfo', { payment_method: paymentMethod });
}

function trackScrollDepth() {
    let tracked50 = false, tracked75 = false, tracked100 = false;
    
    window.addEventListener('scroll', function() {
        const scrollPercent = (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight * 100;
        
        if (scrollPercent >= 50 && !tracked50) {
            tracked50 = true;
            trackEvent('Scroll', { depth: 50 });
        }
        if (scrollPercent >= 75 && !tracked75) {
            tracked75 = true;
            trackEvent('Scroll', { depth: 75 });
        }
        if (scrollPercent >= 100 && !tracked100) {
            tracked100 = true;
            trackEvent('Scroll', { depth: 100 });
        }
    });
}

function trackOutboundLinks() {
    document.querySelectorAll('a[href^="http"]').forEach(link => {
        if (!link.href.includes(window.location.hostname)) {
            link.addEventListener('click', function() {
                trackEvent('OutboundClick', {
                    url: this.href,
                    domain: this.hostname
                });
            });
        }
    });
}

function trackFormSubmit(formId, formName) {
    const form = document.getElementById(formId);
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            trackEvent('FormSubmit', {
                form_id: formId,
                form_name: formName || formId
            });
        });
    }
}

function trackWhatsAppClick(productName = '') {
    const whatsappLinks = document.querySelectorAll('a[href*="wa.me"]');
    whatsappLinks.forEach(link => {
        link.addEventListener('click', function() {
            trackEvent('Contact', {
                method: 'whatsapp',
                product: productName || 'general'
            });
        });
    });
}

function initMarketingTracking() {
    trackScrollDepth();
    trackOutboundLinks();
    trackWhatsAppClick();
    
    if (MARKETING_CONFIG.debug) {
        console.log('Marketing Tracking Inicializado');
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMarketingTracking);
} else {
    initMarketingTracking();
}

window.Marketing = {
    trackEvent,
    trackViewContent,
    trackAddToCart,
    trackInitiateCheckout,
    trackPurchase,
    trackLead,
    trackContact,
    trackSearch,
    config: MARKETING_CONFIG
};