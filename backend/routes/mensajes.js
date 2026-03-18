const express = require('express');
const router = express.Router();
const db = require('../database/conection');
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, async (req, res) => {
    try {
        const [mensajes] = await db.query('SELECT * FROM mensajes ORDER BY fecha DESC');
        res.json(mensajes);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener mensajes' });
    }
});

router.get('/sin-leer', authMiddleware, async (req, res) => {
    try {
        const [mensajes] = await db.query('SELECT COUNT(*) as total FROM mensajes WHERE leido = 0');
        res.json(mensajes[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener mensajes' });
    }
});

router.post('/', [
    body('nombre_cliente').notEmpty().trim(),
    body('correo_cliente').isEmail(),
    body('mensaje').notEmpty().trim()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { nombre_cliente, correo_cliente, mensaje } = req.body;
        await db.query(
            'INSERT INTO mensajes (nombre_cliente, correo_cliente, mensaje) VALUES (?, ?, ?)',
            [nombre_cliente, correo_cliente, mensaje]
        );
        res.status(201).json({ message: 'Mensaje enviado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al enviar mensaje' });
    }
});

router.put('/:id/leer', authMiddleware, async (req, res) => {
    try {
        await db.query('UPDATE mensajes SET leido = 1 WHERE id = ?', [req.params.id]);
        res.json({ message: 'Mensaje marcado como leído' });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar mensaje' });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await db.query('DELETE FROM mensajes WHERE id = ?', [req.params.id]);
        res.json({ message: 'Mensaje eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar mensaje' });
    }
});

module.exports = router;
