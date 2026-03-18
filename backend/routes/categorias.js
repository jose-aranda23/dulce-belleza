const express = require('express');
const router = express.Router();
const db = require('../database/conection');
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/auth');

router.get('/', async (req, res) => {
    try {
        const [categorias] = await db.query('SELECT * FROM categorias WHERE estado = ? ORDER BY nombre', ['activo']);
        res.json(categorias);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener categorías' });
    }
});

router.get('/todos', authMiddleware, async (req, res) => {
    try {
        const [categorias] = await db.query('SELECT * FROM categorias ORDER BY nombre');
        res.json(categorias);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener categorías' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const [categorias] = await db.query('SELECT * FROM categorias WHERE id = ?', [req.params.id]);
        if (categorias.length === 0) {
            return res.status(404).json({ error: 'Categoría no encontrada' });
        }
        res.json(categorias[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener categoría' });
    }
});

router.post('/', authMiddleware, [
    body('nombre').notEmpty().trim()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { nombre, descripcion, icono } = req.body;
        const iconoValue = icono && icono.trim() !== '' ? icono : null;
        const [result] = await db.query(
            'INSERT INTO categorias (nombre, descripcion, icono, estado) VALUES (?, ?, ?, ?)',
            [nombre, descripcion, iconoValue, 'activo']
        );
        res.status(201).json({ id: result.insertId, message: 'Categoría creada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al crear categoría' });
    }
});

router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { nombre, descripcion, icono, estado } = req.body;
        await db.query(
            'UPDATE categorias SET nombre = ?, descripcion = ?, icono = ?, estado = ? WHERE id = ?',
            [nombre, descripcion, icono, estado, req.params.id]
        );
        res.json({ message: 'Categoría actualizada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar categoría' });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.query('DELETE FROM categorias WHERE id = ?', [req.params.id]);
        res.json({ message: 'Categoría eliminada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar categoría' });
    }
});

module.exports = router;
