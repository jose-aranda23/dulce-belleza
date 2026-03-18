require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/frontend', express.static(path.join(__dirname, '../frontend')));

const db = require('./database/conection');
const facebookService = require('./services/facebook');

const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'No autorizado' });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido' });
    }
};

app.use('/api/productos', require('./routes/productos'));
app.use('/api/categorias', require('./routes/categorias'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/mensajes', require('./routes/mensajes'));
app.use('/api/resenas', require('./routes/resenas'));
app.use('/api/config', require('./routes/config'));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('/tienda', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/tienda.html'));
});

app.get('/producto/:id', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/producto.html'));
});

app.get('/categorias', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/categorias.html'));
});

app.get('/categoria/:id', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/categoria.html'));
});

app.get('/contacto', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/contacto.html'));
});

app.get('/sobre-nosotros', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/sobre-nosotros.html'));
});

app.get('/blog', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/blog.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/admin/login.html'));
});

app.get('/admin/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/admin/dashboard.html'));
});

app.get('/admin/productos', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/admin/productos.html'));
});

app.get('/admin/productos/nuevo', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/admin/nuevo-producto.html'));
});

app.get('/admin/productos/editar/:id', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/admin/editar-producto.html'));
});

app.get('/admin/categorias', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/admin/categorias.html'));
});

app.get('/admin/mensajes', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/admin/mensajes.html'));
});

app.get('/admin/resenas', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/pages/admin/resenas.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    
    if (facebookService.isConfigured()) {
        facebookService.startAutoRenewal(24);
    }
});
