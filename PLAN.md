# 🎵 DiscoDJ — Plan de Desarrollo

> Sistema de gestión de disquerías con múltiples sucursales, roles y control de stock.

---

## 📋 Estado del proyecto

| Fase | Estado | Versión |
|------|--------|---------|
| **Fase 1 — MVP** | ✅ Implementada | `v1.2.0` |
| **Fase 2 — Carrito + Ventas** | 🔲 Pendiente | — |
| **Fase 3 — Reportes + Mejoras** | 🔲 Pendiente | — |

---

## 📁 Estructura del monorepo

```
disco-dj/
├── README.md              ← Documentación unificada
├── PLAN.md                ← Este archivo (plan de desarrollo)
├── .env.example           ← Template de variables de entorno
├── .gitignore             ← Raíz (Java, Node, IDE, OS)
├── docker-compose.yml     ← Orquestación completa
├── backend/               ← Spring Boot API (antes disco-dj-backend/)
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/
└── frontend/              ← React SPA (antes disco-dj-frontend/)
    ├── package.json
    ├── vite.config.ts
    ├── Dockerfile
    └── src/
```

> **Ventaja pedagógica**: un solo `git clone`, un solo `README`, un solo `docker compose up -d`.
> Los alumnos ven `backend/` y `frontend/` — nombres obvios, sin prefijos repetidos.

---

## 🏗️ Arquitectura general

```
┌─────────────────────────────────────────────────────┐
│                    Frontend                          │
│              React 19 + Vite 6 + TS                 │
│              TailwindCSS 4 + React Router 7          │
└──────────────────┬──────────────────────────────────┘
                   │  HTTP (JSON)
                   ▼
┌─────────────────────────────────────────────────────┐
│               Backend (REST API)                     │
│        Spring Boot 3.4.4 + Java 21 + Maven           │
│   ┌─────────┬──────────┬──────────┬──────────────┐  │
│   │  Auth   │  Public  │ Private  │  Global      │  │
│   │ /auth/* │ /public/*│ /api/*   │  Exception   │  │
│   └─────────┴──────────┴──────────┴──────────────┘  │
│   ┌──────────────────────────────────────────────┐   │
│   │     JWT Security + Spring Security           │   │
│   │     JPA/Hibernate + Flyway Migrations        │   │
│   └──────────────────────────────────────────────┘   │
└──────────────────┬──────────────────────────────────┘
                   │  JDBC
                   ▼
┌─────────────────────────────────────────────────────┐
│         PostgreSQL 16                                │
│   Base de datos: discodj_bdd                         │
│   Usuario: discodj_user                              │
└─────────────────────────────────────────────────────┘
```

---

## 👥 Roles del sistema

| Rol | Alcance |
|-----|---------|
| **ADMIN** | Control total: CRUD sucursales, usuarios, discos, inventario |
| **DISQUERO** | Administra **su sucursal**: usuarios, discos, inventario, ventas |
| **VENDEDOR** | Solo registra ventas en su sucursal, sin editar catálogo |
| **CLIENTE** | Usuario registrado: carrito, historial de compras |
| **PUBLICO** | Sin autenticar: solo ve galería pública de discos |

---

## 🗄️ Base de datos — Esquema

### Tablas (6)

| Tabla | Columnas clave | Relaciones |
|-------|---------------|------------|
| `sucursales` | id, nombre, direccion, telefono, email, activo | — |
| `usuarios` | id, username, email, password, nombre, apellido, rol | sucursal_id → sucursales |
| `generos` | id, nombre, descripcion, activo | — |
| `artistas` | id, nombre, descripcion, activo | — |
| `discos` | id, titulo, anio_lanzamiento, precio_venta, caratula_url | artista_id → artistas, genero_id → generos |
| `inventario` | id, cantidad | disco_id → discos, sucursal_id → sucursales |

### Constraints
- `usuarios.email` → UNIQUE
- `usuarios.username` → UNIQUE
- `generos.nombre` → UNIQUE
- `inventario(disco_id, sucursal_id)` → UNIQUE
- `usuarios.rol` → CHECK (ADMIN, DISQUERO, VENDEDOR, CLIENTE)
- Triggers `updated_at` en tablas con timestamps

---

## 🌐 API REST

### 🔓 Públicas (sin autenticación)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/login` | Inicio de sesión → JWT |
| POST | `/api/auth/register` | Registro como CLIENTE |
| POST | `/api/auth/refresh` | Renovar tokens |
| GET | `/api/public/discos` | Catálogo público (filtros: generoId, artistaId, search) |
| GET | `/api/public/discos/{id}` | Detalle de disco |
| GET | `/api/public/sucursales` | Sucursales activas |
| GET | `/api/public/artistas` | Listar artistas activos |
| GET | `/api/public/generos` | Listar géneros activos |

### 🔒 Privadas (requieren JWT)

#### Sucursales — `@PreAuthorize('hasRole(''ADMIN'')')`

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/sucursales` | Listar todas |
| GET | `/api/sucursales/{id}` | Detalle |
| POST | `/api/sucursales` | Crear |
| PUT | `/api/sucursales/{id}` | Actualizar |
| DELETE | `/api/sucursales/{id}` | Eliminar (soft) |

#### Usuarios — `@PreAuthorize('hasAnyRole(''ADMIN'', ''DISQUERO'')')`

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/usuarios` | Listar (ADMIN: todos, DISQUERO: su sucursal) |
| GET | `/api/usuarios/{id}` | Detalle |
| POST | `/api/usuarios` | Crear |
| PUT | `/api/usuarios/{id}` | Actualizar |
| DELETE | `/api/usuarios/{id}` | Eliminar (solo ADMIN) |

#### Discos — `@PreAuthorize('hasAnyRole(''ADMIN'', ''DISQUERO'')')`

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/discos` | Listar (incluye inactivos) |
| POST | `/api/discos` | Crear |
| PUT | `/api/discos/{id}` | Actualizar |
| DELETE | `/api/discos/{id}` | Eliminar (soft) |

#### Inventario — `@PreAuthorize('hasAnyRole(''ADMIN'', ''DISQUERO'')')`

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/inventario` | Consultar (filtros: discoId, sucursalId) |
| POST | `/api/inventario` | Crear o actualizar stock |
| PUT | `/api/inventario/{id}` | Actualizar cantidad |
| DELETE | `/api/inventario/{id}` | Eliminar |

---

## 🖥️ Frontend — SPA

### Rutas

| Ruta | Vista | Roles | Estado |
|------|-------|-------|--------|
| `/` | Landing + catálogo público | Público | ✅ |
| `/catalogo` | Catálogo con filtros | Público | ✅ |
| `/catalogo/:id` | Detalle de disco | Público | ✅ |
| `/login` | Inicio de sesión | Público | ✅ |
| `/register` | Registro | Público | ✅ |
| `/admin` | Dashboard ADMIN con tabs (Dashboard, Sucursales, Usuarios, Discos, Inventario) | ADMIN | ✅ |
| `/sucursal` | Dashboard DISQUERO (Inventario, Usuarios, Mi Sucursal) | DISQUERO | ✅ |
| `/ventas` | Panel de Ventas (preparado para Fase 2) | VENDEDOR | ✅ (Parcial) |
| `/carrito` | Carrito de compras (placeholder Fase 2) | CLIENTE | 🔲 |
| `/mis-compras` | Historial de compras (placeholder Fase 2) | CLIENTE | 🔲 |

### Componentes principales

| Componente | Propósito |
|------------|-----------|
| `Navbar` | Navegación responsiva con menú según rol |
| `ProtectedRoute` | Guard de rutas por autenticación y rol |asd@asd.com
| `Layout` | Layout común (Navbar + main + footer) |
| `LoginPage` | Formulario de inicio de sesión |
| `RegisterPage` | Formulario de registro |
| `CatalogoPage` | Grid de discos con búsqueda y filtros |
| `DetalleDiscoPage` | Vista detallada de un disco con imagen e información |
| `AdminDashboard` | Panel ADMIN con tabs (Dashboard, Sucursales, Usuarios, Discos, Inventario) |
| `DisqueroDashboard` | Panel DISQUERO con inventario, usuarios y datos de sucursal |
| `VendedorPage` | Panel de ventas (preparado para Fase 2) |
| `ClientePlaceholderPage` | Página placeholder reutilizable para rutas de CLIENTE en Fase 2 |

---

## 🐳 Docker

### Servicios (docker-compose.yml)

| Servicio | Imagen | Puerto | Depende de |
|----------|--------|--------|------------|
| `db` | `postgres:16-alpine` | `5432` | — |
| `backend` | Build local (Dockerfile) | `8080` | `db` (healthy) |
| `frontend` | Build local (Dockerfile) | `5173` | `backend` |

### Dockerfiles multi-stage

- **Backend**: `maven:3.9.9-eclipse-temurin-21` → `eclipse-temurin:21-jre-alpine`
- **Frontend**: `node:22-alpine` → `nginx:alpine` (con SPA routing + proxy `/api/`)

---

## ✅ Fase 1 — MVP (Completada)

### Backend
- [x] Proyecto Spring Boot con Maven y Java 21
- [x] 6 entidades JPA (Sucursal, Usuario, Genero, Artista, Disco, Inventario)
- [x] Repositorios con consultas personalizadas
- [x] DTOs de request/response con validaciones
- [x] Servicios con interfaz + implementación (`@Transactional`)
- [x] Seguridad JWT completa (jjwt 0.12.6)
- [x] Split de APIs: públicas (`/auth/`, `/public/`) y privadas
- [x] Control de roles con `@PreAuthorize`
- [x] Manejo global de excepciones (`@ControllerAdvice`)
- [x] Migración Flyway V1 con triggers e índices

### Frontend
- [x] React 19 + Vite 6 + TailwindCSS 4 + TypeScript
- [x] Login y registro con auto-redirección por rol
- [x] Catálogo público con búsqueda y filtros
- [x] Panel ADMIN con tabs (Dashboard, Sucursales, Usuarios, Discos, Inventario)
- [x] Formulario de discos con selectores desplegables de artista y género (datos vía API)
- [x] DiscosTab usa endpoint privado con `incluirInactivos=true` para CRUD completo
- [x] Pestaña Inventario con CRUD completo (alta, modificación, eliminación de stock)
- [x] Navbar responsivo con menú contextual por rol
- [x] Refresh token automático (interceptor Axios)
- [x] 3 estados por página: loading, error, empty
- [x] Panel DISQUERO con inventario, usuarios y datos de sucursal
- [x] Página de Ventas preparada para Fase 2
- [x] Página de detalle de disco (`/catalogo/:id`) con imagen e información
- [x] Navbar: enlaces de CLIENTE apuntan a rutas reales (`/carrito`, `/mis-compras`)

### Docker
- [x] Dockerfile multi-stage para backend
- [x] Dockerfile multi-stage para frontend (Nginx + SPA)
- [x] docker-compose.yml con 3 servicios
- [x] nginx.conf con proxy reverso `/api/` → backend
- [x] `.dockerignore` para backend y frontend

### Configuración
- [x] `.env` raíz con variables compartidas
- [x] `.env` backend con defaults (spring-dotenv)
- [x] `.env` frontend con VITE_API_URL
- [x] Parámetros en application.properties con `${VAR:default}`
- [x] Monorepo: backend/ + frontend/ en un solo repositorio
- [x] `.gitignore` raíz unificado
- [x] `.env.example` template para nuevos desarrolladores
- [x] `README.md` unificado con documentación completa

### Seed de datos
- [x] `DataSeeder.java` — Se ejecuta automáticamente al iniciar la app si la BD está vacía
- [x] 2 sucursales (Central y Norte)
- [x] 5 géneros musicales (Rock, Pop, Jazz, Electrónica, Clásica)
- [x] 7 artistas (The Beatles, Michael Jackson, Queen, Pink Floyd, Miles Davis, Daft Punk, Beethoven)
- [x] 9 discos de prueba con precios y carátulas
- [x] 4 usuarios (admin, disquero1, vendedor1, cliente1)
- [x] Inventario con stock en ambas sucursales

#### Usuarios de prueba

| Usuario | Email | Contraseña | Rol | Sucursal |
|---------|-------|------------|-----|----------|
| admin | admin@discodj.com | Admin123456 | ADMIN | — |
| disquero1 | disquero@discodj.com | Disquero123456 | DISQUERO | Sucursal Central |
| vendedor1 | vendedor@discodj.com | Vendedor123456 | VENDEDOR | Sucursal Central |
| cliente1 | cliente@discodj.com | Cliente123456 | CLIENTE | — |

---

## 🔲 Fase 2 — Carrito + Ventas (Pendiente)

### Backend
- [ ] Entidad `Carrito` (usuario, sucursal)
- [ ] Entidad `CarritoItem` (carrito, disco, cantidad)
- [ ] Entidad `Venta` (usuario vendedor, sucursal, cliente, total, estado)
- [ ] Entidad `DetalleVenta` (venta, disco, cantidad, precio_unitario)
- [ ] Controlador `/api/carrito` (CRUD items)
- [ ] Controlador `/api/ventas` (crear venta, listar, detalle)
- [ ] Servicio de ventas con descuento de stock automático
- [ ] Flyway migration V2

### Frontend
- [ ] Página de Carrito (CLIENTE)
- [ ] Historial de compras (CLIENTE)
- [ ] Módulo de Ventas completo (registro, detalle, cobro)

---

## 🔲 Fase 3 — Reportes + Mejoras (Pendiente)

### Backend
- [ ] Reportes: ventas por sucursal, por período, más vendidos
- [ ] Subida de imágenes de carátulas (multipart)
- [ ] Paginación en listados
- [ ] Tests unitarios y de integración (JUnit 5 + Mockito + Testcontainers)

### Frontend
- [ ] Dashboard con gráficos (Chart.js o similar)
- [ ] Subida de imágenes
- [ ] PWA (offline, service worker)
- [ ] Modo oscuro

### Infraestructura
- [ ] CI/CD (GitHub Actions)
- [ ] HTTPS (certbot/letsencrypt)

---

## 🐞 Issues Conocidos

| # | Descripción | Prioridad |
|---|-------------|-----------|
| 1 | Fase 2 (Carrito+Ventas) y Fase 3 (Reportes+Mejoras) pendientes | — |

---

## 🧑‍💻 Para desarrolladores

### Stack técnico
- **Frontend**: React 19 + Vite 6 + TypeScript + TailwindCSS 4 + React Router 7
- **Backend**: Java 21 + Spring Boot 3.4.4 + Maven + Spring Security + JPA/Hibernate + Flyway
- **BD**: PostgreSQL 16
- **Auth**: JWT (jjwt 0.12.6) con refresh tokens

### Convenciones
- Backend: `@PreAuthorize` para control de roles, `@Transactional` en servicios, `@Valid` en DTOs
- Frontend: 3 estados por página (loading ✏️, error ❌, empty 📭), Axios interceptors para refresh token
- Git: monorepo (backend/ + frontend/ en un solo repositorio)

### Para agregar un nuevo endpoint
1. Crear DTOs en `dto/<entidad>/`
2. Crear repositorio en `repository/` si no existe
3. Crear servicio (interfaz + impl) en `service/` y `service/impl/`
4. Crear controlador en `controller/` con `@PreAuthorize` según el rol
5. Si es público, agregarlo a `PublicController` o usar `.permitAll()` en SecurityConfig
6. Documentar en PLAN.md

### Para agregar una nueva página
1. Crear el componente en `src/pages/`
2. Agregar la ruta en `App.tsx` con `ProtectedRoute` si requiere autenticación
3. Agregar enlaces en `Navbar.tsx` según el rol
4. Crear los servicios necesarios en `src/services/`

---

## 🚀 Cómo ejecutar

### Local (desarrollo)

```bash
# Terminal 1 — Backend
cd backend
mvn spring-boot:run

# Terminal 2 — Frontend
cd frontend
pnpm dev
```

### Docker (todo en uno)

```bash
docker compose up -d
```

### Requisitos
- Java 21+ y Maven 3.9+ (backend)
- Node 22+ y pnpm 11+ (frontend)
- PostgreSQL 16 (local) o Docker (contenedor)
