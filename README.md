# 🎵 DiscoDJ — Sistema de Gestión de Disquerías

> Aplicación web completa para administrar una cadena de disquerías con múltiples sucursales, control de stock, roles de usuario y ventas.

---

## 📋 Tabla de contenidos

- [¿Qué es DiscoDJ?](#qué-es-discodj)
- [Stack tecnológico](#stack-tecnológico)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos previos](#requisitos-previos)
- [Puesta en marcha rápida (Docker)](#puesta-en-marcha-rápida-docker)
- [Desarrollo local](#desarrollo-local)
- [Usuarios de prueba](#usuarios-de-prueba)
- [Arquitectura](#arquitectura)
- [Plan de desarrollo](#plan-de-desarrollo)
- [Licencia](#licencia)

---

## ¿Qué es DiscoDJ?

DiscoDJ es un **sistema de gestión empresarial** para disquerías con sucursales. Permite:

- **Catálogo público** de discos con búsqueda y filtros por género/artista
- **Gestión de stock** por sucursal (alta, modificación, eliminación)
- **Múltiples roles**: ADMIN, DISQUERO (encargado de sucursal), VENDEDOR, CLIENTE
- **Autenticación JWT** con login, registro y refresh tokens
- **Panel de administración** con tabs y CRUD completo de entidades
- **Vista de detalle** de cada disco con precio e información

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| **Frontend** | React 19 + Vite 6 + TypeScript + TailwindCSS 4 + React Router 7 |
| **Backend** | Java 21 + Spring Boot 3.4.4 + Spring Security + JPA/Hibernate |
| **Base de datos** | PostgreSQL 16 |
| **Migraciones** | Flyway (schema) + DataSeeder (datos de prueba) |
| **Autenticación** | JWT (jjwt 0.12.6) con access + refresh tokens |
| **Contenedores** | Docker + Docker Compose |
| **Frontend tooling** | pnpm 11 |

---

## Estructura del proyecto

```
disco-dj/                         ← 📦 Raíz del monorepo
├── README.md                     ← Esta documentación
├── PLAN.md                       ← Plan de desarrollo detallado
├── .env.example                  ← Template de variables de entorno
├── .gitignore                    ← Para todo el proyecto
├── docker-compose.yml            ← Levanta todo con un comando
│
├── backend/                      ← 🖥️ API REST (Spring Boot)
│   ├── pom.xml
│   ├── Dockerfile
│   ├── .dockerignore
│   └── src/
│       ├── main/
│       │   ├── java/com/discodj/
│       │   │   ├── config/       ← Seguridad JWT, CORS, DataSeeder
│       │   │   ├── controller/   ← Controladores REST
│       │   │   ├── dto/          ← DTOs de request/response
│       │   │   ├── exception/    ← Manejo global de errores
│       │   │   ├── model/        ← Entidades JPA
│       │   │   ├── repository/   ← Repositorios Spring Data
│       │   │   ├── security/     ← Filtros JWT, UserDetailsService
│       │   │   └── service/      ← Lógica de negocio
│       │   └── resources/
│       │       ├── application.properties
│       │       └── db/migration/ ← Migraciones Flyway
│       └── test/                 ← Tests (JUnit 5 + Mockito)
│
└── frontend/                     ← 🎨 SPA (React + Vite)
    ├── package.json
    ├── pnpm-lock.yaml
    ├── vite.config.ts
    ├── tsconfig.json
    ├── index.html
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        ├── components/           ← Componentes reutilizables
        │   ├── Navbar.tsx
        │   ├── ProtectedRoute.tsx
        │   └── Layout.tsx
        ├── contexts/             ← AuthContext
        ├── pages/                ← Páginas de la aplicación
        ├── services/             ← Axios API services
        ├── types/                ← TypeScript interfaces
        └── utils/                ← Utilidades
```

---

## Requisitos previos

### Opción A — Con Docker (recomendado para empezar)

Solo necesitas **Docker** y **Docker Compose** instalados:

```bash
docker --version
docker compose version
```

### Opción B — Desarrollo local

| Herramienta | Versión | Para qué |
|-------------|---------|----------|
| Java JDK | 21+ | Compilar backend |
| Maven | 3.9+ | Build backend |
| Node.js | 22+ | Ejecutar frontend |
| pnpm | 11+ | Gestor de paquetes |
| PostgreSQL | 16 | Base de datos |

---

## Puesta en marcha rápida (Docker)

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd disco-dj

# 2. Configurar variables de entorno
cp .env.example .env

# 3. ¡Levantar todo!
docker compose up -d
```

Esto inicia 3 contenedores:
- **PostgreSQL 16** (base de datos)
- **Backend Spring Boot** (API en puerto 8080)
- **Frontend React** (Nginx en puerto 5173 / 80)

La primera vez puede tardar unos minutos (descarga dependencias y compila).

### Seed de datos automático

Al iniciar, si la base de datos está vacía, el sistema **carga automáticamente** datos de prueba:
2 sucursales, 5 géneros, 7 artistas, 9 discos, 4 usuarios y stock inicial.

---

## Desarrollo local

### Terminal 1 — Backend

```bash
cd backend
mvn spring-boot:run
```

El backend arranca en `http://localhost:8080`.

### Terminal 2 — Frontend

```bash
cd frontend
pnpm install    # Solo la primera vez
pnpm dev
```

El frontend arranca en `http://localhost:5173`.

### Base de datos

Si no usas Docker para la BD, necesitas una instancia local de PostgreSQL 16.
Las credenciales se configuran en tu archivo `.env`.

---

## Usuarios de prueba

| Rol | Email | Contraseña |
|-----|-------|-----------|
| 🛡️ **ADMIN** | admin@discodj.com | Admin123456 |
| 🏪 **DISQUERO** | disquero1@discodj.com | Disquero123456 |
| 🛒 **VENDEDOR** | vendedor1@discodj.com | Vendedor123456 |
| 👤 **CLIENTE** | cliente1@discodj.com | Cliente123456 |

> Estos usuarios se crean automáticamente al iniciar la aplicación por primera vez (vía `DataSeeder.java`).

---

## Arquitectura

```
                    ┌─────────────────────┐
                    │     Frontend         │
                    │  React 19 + Vite     │
                    │  TailwindCSS 4       │
                    └────────┬────────────┘
                             │  HTTP (JSON)
                             ▼
┌─────────────────────────────────────────────────┐
│               Backend (REST API)                 │
│        Spring Boot 3 + Java 21 + Maven           │
│   ┌─────────┬──────────┬──────────┬──────────┐  │
│   │  Auth   │  Public  │ Private  │  Global  │  │
│   │ /auth/* │/public/* │ /api/*   │Exception │  │
│   └─────────┴──────────┴──────────┴──────────┘  │
│   ┌─────────────────────────────────────────┐    │
│   │   JWT Security + Spring Security        │    │
│   │   JPA/Hibernate + Flyway Migrations     │    │
│   └─────────────────────────────────────────┘    │
└───────────────────────┬─────────────────────────┘
                        │  JDBC
                        ▼
               ┌────────────────┐
               │  PostgreSQL 16 │
               │  discodj_bdd   │
               └────────────────┘
```

### Roles y permisos

| Rol | Acceso |
|-----|--------|
| **ADMIN** | Todo: CRUD sucursales, usuarios, discos, inventario, dashboard completo |
| **DISQUERO** | Inventario de su sucursal, usuarios de su sucursal, ver datos de su sucursal |
| **VENDEDOR** | Panel de ventas (Fase 2) |
| **CLIENTE** | Catálogo público, carrito, historial de compras (Fase 2) |
| **Anónimo** | Catálogo público, login, registro |

### APIs públicas vs privadas

| Prefijo | Acceso | Propósito |
|---------|--------|-----------|
| `POST /api/auth/**` | Público | Login, registro, refresh token |
| `GET /api/public/**` | Público | Catálogo, artistas, géneros |
| `GET/POST/PUT/DELETE /api/**` | Autenticado | CRUD según rol |

---

## Plan de desarrollo

El plan completo con fases, checklist y tareas pendientes está en [`PLAN.md`](./PLAN.md).

| Fase | Estado |
|------|--------|
| **Fase 1 — MVP** (backend + frontend + docker) | ✅ Completado |
| **Fase 2 — Carrito + Ventas** | 🔲 Pendiente |
| **Fase 3 — Reportes + Mejoras** | 🔲 Pendiente |

---

## Licencia

Proyecto educativo — sin licencia específica.
