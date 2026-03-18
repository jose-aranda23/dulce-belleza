const express = require('express');
const router = express.Router();
const db = require('../database/conection');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.post('/login', async (req, res) => {
    try {
        const { correo, contraseña } = req.body;
        const [usuarios] = await db.query(
            'SELECT * FROM usuarios_admin WHERE correo = ? AND estado = ?',
            [correo, 'activo']
        );
        
        if (usuarios.length === 0) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }
        
        const usuario = usuarios[0];
        const passwordMatch = await bcrypt.compare(contraseña, usuario.contraseña);
        
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }
        
        const token = jwt.sign(
            { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
            process.env.JWT_SECRET || 'secreto',
            { expiresIn: '24h' }
        );
        
        res.json({ 
            token, 
            usuario: { 
                id: usuario.id, 
                nombre: usuario.nombre, 
                correo: usuario.correo, 
                rol: usuario.rol 
            } 
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ error: 'Error al iniciar sesión' });
    }
});

router.get('/verificar', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'No autorizado' });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
        res.json({ valido: true, usuario: decoded });
    } catch (error) {
        res.status(401).json({ error: 'Token inválido' });
    }
});

module.exports = router;
