const express = require('express');
const router = express.Router();
const db = require('../database/conection');
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/auth');

router.get('/', async (req, res) => {
    try {
        const [reseñas] = await db.query(
            'SELECT r.*, p.nombre as producto_nombre FROM reseñas r LEFT JOIN productos p ON r.producto_id = p.id WHERE r.estado = ? ORDER BY r.fecha DESC',
            ['aprobado']
        );
        res.json(reseñas);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener reseñas' });
    }
});

router.get('/producto/:producto_id', async (req, res) => {
    try {
        const [reseñas] = await db.query(
            'SELECT * FROM reseñas WHERE producto_id = ? AND estado = ? ORDER BY fecha DESC',
            [req.params.producto_id, 'aprobado']
        );
        res.json(reseñas);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener reseñas' });
    }
});

router.get('/todos', authMiddleware, async (req, res) => {
    try {
        const [reseñas] = await db.query(
            'SELECT r.*, p.nombre as producto_nombre FROM reseñas r LEFT JOIN productos p ON r.producto_id = p.id ORDER BY r.fecha DESC'
        );
        res.json(reseñas);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener reseñas' });
    }
});

router.post('/', [
    body('producto_id').isInt(),
    body('nombre_cliente').notEmpty().trim(),
    body('calificacion').isInt({ min: 1, max: 5 }),
    body('comentario').optional().trim()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { producto_id, nombre_cliente, correo_cliente, calificacion, comentario } = req.body;
        await db.query(
            'INSERT INTO reseñas (producto_id, nombre_cliente, correo_cliente, calificacion, comentario, estado) VALUES (?, ?, ?, ?, ?, ?)',
            [producto_id, nombre_cliente, correo_cliente, calificacion, comentario, 'pendiente']
        );
        res.status(201).json({ message: 'Reseña enviada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al enviar reseña' });
    }
});

router.put('/:id/estado', authMiddleware, async (req, res) => {
    try {
        const { estado } = req.body;
        await db.query('UPDATE reseñas SET estado = ? WHERE id = ?', [estado, req.params.id]);
        res.json({ message: 'Reseña actualizada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar reseña' });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.query('DELETE FROM reseñas WHERE id = ?', [req.params.id]);
        res.json({ message: 'Reseña eliminada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar reseña' });
    }
});

module.exports = router;
