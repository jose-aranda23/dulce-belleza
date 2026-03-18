const express = require('express');
const router = express.Router();
const db = require('../database/conection');
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const facebookService = require('../services/facebook');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) {
            return cb(null, true);
        }
        cb(new Error('Solo se permiten imágenes (jpeg, jpg, png, gif, webp)'));
    }
});

router.get('/', async (req, res) => {
    try {
        const [productos] = await db.query(
            'SELECT p.*, c.nombre as categoria_nombre FROM productos p LEFT JOIN categorias c ON p.categoria_id = c.id WHERE p.estado = ? ORDER BY p.fecha_creacion DESC',
            ['activo']
        );
        res.json(productos);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener productos' });
    }
});

router.get('/destacados', async (req, res) => {
    try {
        const [productos] = await db.query(
            'SELECT p.*, c.nombre as categoria_nombre FROM productos p LEFT JOIN categorias c ON p.categoria_id = c.id WHERE p.estado = ? AND p.destacado = 1 ORDER BY p.fecha_creacion DESC LIMIT 8',
            ['activo']
        );
        res.json(productos);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener productos destacados' });
    }
});

router.get('/nuevos', async (req, res) => {
    try {
        const [productos] = await db.query(
            'SELECT p.*, c.nombre as categoria_nombre FROM productos p LEFT JOIN categorias c ON p.categoria_id = c.id WHERE p.estado = ? AND p.nuevo = 1 ORDER BY p.fecha_creacion DESC LIMIT 8',
            ['activo']
        );
        res.json(productos);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener productos nuevos' });
    }
});

router.get('/buscar', async (req, res) => {
    try {
        const { q } = req.query;
        const [productos] = await db.query(
            'SELECT p.*, c.nombre as categoria_nombre FROM productos p LEFT JOIN categorias c ON p.categoria_id = c.id WHERE p.estado = ? AND p.nombre LIKE ?',
            ['activo', `%${q}%`]
        );
        res.json(productos);
    } catch (error) {
        res.status(500).json({ error: 'Error al buscar productos' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const [productos] = await db.query(
            'SELECT p.*, c.nombre as categoria_nombre FROM productos p LEFT JOIN categorias c ON p.categoria_id = c.id WHERE p.id = ?',
            [req.params.id]
        );
        if (productos.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }
        res.json(productos[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener producto' });
    }
});

router.post('/', authMiddleware, [
    body('nombre').notEmpty().trim(),
    body('precio').isFloat({ min: 0 }),
    body('categoria_id').optional().isInt()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { nombre, descripcion, precio, imagen, categoria_id, destacado, nuevo, publicarFacebook } = req.body;
        const catId = categoria_id === '' || categoria_id === null || categoria_id === undefined ? null : parseInt(categoria_id);
        
        const [result] = await db.query(
            'INSERT INTO productos (nombre, descripcion, precio, imagen, categoria_id, estado, destacado, nuevo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [nombre, descripcion, precio, imagen || 'default.jpg', catId, 'activo', destacado ? 1 : 0, nuevo ? 1 : 0]
        );
        
        const nuevoProducto = {
            id: result.insertId,
            nombre,
            descripcion,
            precio,
            imagen: imagen || 'default.jpg',
            categoria_id: catId,
            destacado: destacado || false,
            nuevo: nuevo || false
        };
        
        if (publicarFacebook !== false) {
            let categoriaNombre = '';
            if (catId) {
                try {
                    const [categorias] = await db.query('SELECT nombre FROM categorias WHERE id = ?', [catId]);
                    if (categorias.length > 0) {
                        categoriaNombre = categorias[0].nombre;
                    }
                } catch (e) {}
            }
            
            facebookService.publishNewProduct(nuevoProducto, categoriaNombre).catch(err => {
                console.error('Error al publicar en Facebook:', err);
            });
        }
        
        res.status(201).json({ id: result.insertId, message: 'Producto creado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al crear producto' });
    }
});

router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { nombre, descripcion, precio, imagen, categoria_id, estado, destacado, nuevo } = req.body;
        const catId = categoria_id === '' || categoria_id === null || categoria_id === undefined ? null : parseInt(categoria_id);
        await db.query(
            'UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, imagen = ?, categoria_id = ?, estado = ?, destacado = ?, nuevo = ? WHERE id = ?',
            [nombre, descripcion, precio, imagen, catId, estado, destacado ? 1 : 0, nuevo ? 1 : 0, req.params.id]
        );
        res.json({ message: 'Producto actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar producto' });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.query('DELETE FROM productos WHERE id = ?', [req.params.id]);
        res.json({ message: 'Producto eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar producto' });
    }
});

router.post('/upload', authMiddleware, upload.single('imagen'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No se ha proporcionado ninguna imagen' });
        }
        res.json({ 
            message: 'Imagen subida exitosamente',
            filename: req.file.filename,
            url: `/uploads/${req.file.filename}`
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al subir imagen' });
    }
});

module.exports = router;
