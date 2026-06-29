-- ============================================================
-- DiscoDJ - Migración inicial del esquema
-- ============================================================

-- Función trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. Sucursales
-- ============================================================
CREATE TABLE IF NOT EXISTS sucursales (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    direccion VARCHAR(255),
    telefono VARCHAR(50),
    email VARCHAR(255),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TRIGGER trg_sucursales_updated_at
    BEFORE UPDATE ON sucursales
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 2. Usuarios
-- ============================================================
CREATE TABLE IF NOT EXISTS usuarios (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    apellido VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL CHECK (rol IN ('ADMIN', 'DISQUERO', 'VENDEDOR', 'CLIENTE')),
    sucursal_id BIGINT REFERENCES sucursales(id),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TRIGGER trg_usuarios_updated_at
    BEFORE UPDATE ON usuarios
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_sucursal ON usuarios(sucursal_id);

-- ============================================================
-- 3. Géneros
-- ============================================================
CREATE TABLE IF NOT EXISTS generos (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

-- ============================================================
-- 4. Artistas
-- ============================================================
CREATE TABLE IF NOT EXISTS artistas (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_artistas_nombre ON artistas(nombre);

-- ============================================================
-- 5. Discos
-- ============================================================
CREATE TABLE IF NOT EXISTS discos (
    id BIGSERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    artista_id BIGINT REFERENCES artistas(id),
    genero_id BIGINT REFERENCES generos(id),
    anio_lanzamiento INTEGER,
    precio_venta NUMERIC(10, 2) NOT NULL,
    caratula_url VARCHAR(500),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TRIGGER trg_discos_updated_at
    BEFORE UPDATE ON discos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_discos_titulo ON discos(titulo);
CREATE INDEX idx_discos_artista ON discos(artista_id);
CREATE INDEX idx_discos_genero ON discos(genero_id);
CREATE INDEX idx_discos_activo ON discos(activo);

-- ============================================================
-- 6. Inventario
-- ============================================================
CREATE TABLE IF NOT EXISTS inventario (
    id BIGSERIAL PRIMARY KEY,
    disco_id BIGINT NOT NULL REFERENCES discos(id),
    sucursal_id BIGINT NOT NULL REFERENCES sucursales(id),
    cantidad INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
    CONSTRAINT uq_inventario_disco_sucursal UNIQUE (disco_id, sucursal_id)
);

CREATE TRIGGER trg_inventario_updated_at
    BEFORE UPDATE ON inventario
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_inventario_disco ON inventario(disco_id);
CREATE INDEX idx_inventario_sucursal ON inventario(sucursal_id);
