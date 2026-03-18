const express = require('express');
const router = express.Router();
const facebookService = require('../services/facebook');

router.get('/', (req, res) => {
    res.json({
        whatsapp: process.env.WHATSAPP_NUMBER || '5491112345678',
        siteUrl: process.env.SITE_URL || 'http://localhost:3000'
    });
});

router.get('/facebook/status', async (req, res) => {
    const result = await facebookService.testConnection();
    res.json(result);
});

module.exports = router;
