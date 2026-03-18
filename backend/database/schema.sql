-- Script de Base de Datos MariaDB para Plataforma E-Commerce
-- Crear base de datos
CREATE DATABASE IF NOT EXISTS ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ecommerce_db;

-- Tabla de usuarios administradores
CREATE TABLE IF NOT EXISTS usuarios_admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    contraseña VARCHAR(255) NOT NULL,
    rol ENUM('admin', 'editor') DEFAULT 'admin',
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_correo (correo),
    INDEX idx_estado (estado)
) ENGINE=InnoDB;

-- Tabla de categorías
CREATE TABLE IF NOT EXISTS categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    icono VARCHAR(10),
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_nombre (nombre),
    INDEX idx_estado (estado)
) ENGINE=InnoDB;

-- Tabla de productos
CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL,
    imagen VARCHAR(255),
    categoria_id INT,
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    destacado TINYINT(1) DEFAULT 0,
    nuevo TINYINT(1) DEFAULT 0,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL,
    INDEX idx_nombre (nombre),
    INDEX idx_categoria (categoria_id),
    INDEX idx_estado (estado),
    INDEX idx_destacado (destacado),
    INDEX idx_nuevo (nuevo)
) ENGINE=InnoDB;

-- Tabla de mensajes de contacto
CREATE TABLE IF NOT EXISTS mensajes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre_cliente VARCHAR(100) NOT NULL,
    correo_cliente VARCHAR(150) NOT NULL,
    mensaje TEXT NOT NULL,
    leido TINYINT(1) DEFAULT 0,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_fecha (fecha),
    INDEX idx_leido (leido)
) ENGINE=InnoDB;

-- Tabla de reseñas de productos
CREATE TABLE IF NOT EXISTS reseñas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    producto_id INT NOT NULL,
    nombre_cliente VARCHAR(100) NOT NULL,
    correo_cliente VARCHAR(150),
    calificacion INT NOT NULL CHECK (calificacion BETWEEN 1 AND 5),
    comentario TEXT,
    estado ENUM('pendiente', 'aprobado', 'rechazado') DEFAULT 'pendiente',
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    INDEX idx_producto (producto_id),
    INDEX idx_estado (estado),
    INDEX idx_fecha (fecha)
) ENGINE=InnoDB;

-- Insertar usuario administrador por defecto (admin@admin.com / admin123)
-- La contraseña está hasheada con bcrypt
INSERT INTO usuarios_admin (nombre, correo, contraseña, rol, estado) VALUES
('Administrador', 'admin@admin.com', '$2b$10$rKvhXH8JGZ5YHxGvXqXzQeYXqXzQeYXqXzQeYXqXzQeYXqXzQeYXqX', 'admin', 'activo');

-- Insertar categorías de ejemplo
INSERT INTO categorias (nombre, descripcion, estado) VALUES
('Electrónica', 'Productos electrónicos y tecnológicos', 'activo'),
('Ropa', 'Vestimenta y accesorios de moda', 'activo'),
('Perfumería', 'Fragancias y perfumes', 'activo'),
('Cosméticos', 'Productos de belleza y cuidado personal', 'activo'),
('Hogar', 'Artículos para el hogar', 'activo');

-- Insertar productos de ejemplo
INSERT INTO productos (nombre, descripcion, precio, imagen, categoria_id, estado, destacado, nuevo) VALUES
('Smartphone Pro', 'Teléfono inteligente de última generación con pantalla OLED y cámara de alta resolución', 699.99, 'producto1.jpg', 1, 'activo', 1, 1),
('Laptop Ultrabook', 'Laptop delgada y potente para trabajo y entretenimiento', 899.99, 'producto2.jpg', 1, 'activo', 1, 0),
('Camisa Formal', 'Camisa de algodón de alta calidad para ocasiones especiales', 49.99, 'producto3.jpg', 2, 'activo', 0, 1),
('Zapatillas Running', 'Zapatillas deportivas profesionales para correr', 89.99, 'producto4.jpg', 4, 'activo', 1, 1),
('Novela Best Seller', 'La novela más vendida del año', 19.99, 'producto5.jpg', 5, 'activo', 0, 0),
('Auriculares Bluetooth', 'Auriculares inalámbricos con cancelación de ruido', 149.99, 'producto6.jpg', 1, 'activo', 1, 0),
('Decoración Sala', 'Set de decoración moderna para tu sala', 129.99, 'producto7.jpg', 3, 'activo', 0, 1),
('Mochila Urbana', 'Mochila resistente para uso diario', 39.99, 'producto2.jpg', 2, 'activo', 0, 0);

-- Insertar reseñas de ejemplo
INSERT INTO reseñas (producto_id, nombre_cliente, correo_cliente, calificacion, comentario, estado) VALUES
(1, 'Juan Pérez', 'juan@email.com', 5, 'Excelente teléfono, muy satisfecho con la compra', 'aprobado'),
(1, 'María García', 'maria@email.com', 4, 'Buen producto, la batería dura mucho', 'aprobado'),
(2, 'Carlos López', 'carlos@email.com', 5, 'La mejor laptop que he tenido', 'aprobado'),
(4, 'Ana Martínez', 'ana@email.com', 5, 'Muy cómodas para correr', 'aprobado');

-- Crear usuario administrador real (contraseña: admin123)
-- Hasheada con bcrypt
UPDATE usuarios_admin SET contraseña = '$2b$10$LQv3c1yqBWVHxkdq0FoHKeUv6joUCqx7Knhvhf5rYqDyYQ6a6F5Gy' WHERE correo = 'admin@admin.com';
