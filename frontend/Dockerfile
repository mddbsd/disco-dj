# ============================================================
# DiscoDJ Frontend - Dockerfile multi-stage
# ============================================================

# ---------- Stage 1: Build (Node) ----------
FROM node:22-alpine AS build

WORKDIR /app

# Copiar archivos de dependencias
COPY package.json pnpm-lock.yaml* package-lock.json* ./

# Instalar pnpm globalmente y luego las dependencias
RUN npm install -g pnpm && \
    if [ -f pnpm-lock.yaml ]; then \
        pnpm install --frozen-lockfile; \
    elif [ -f package-lock.json ]; then \
        npm ci; \
    else \
        pnpm install; \
    fi

# Copiar el resto del código fuente
COPY . .

# Construir la aplicación para producción
RUN pnpm build

# ---------- Stage 2: Run (Nginx) ----------
FROM nginx:alpine

# Copiar los archivos build al directorio servido por nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Configuración personalizada de nginx para SPA routing
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
    CMD wget -qO- http://localhost:80/ || exit 1

# Puerto expuesto
EXPOSE 80

# Iniciar nginx en foreground
CMD ["nginx", "-g", "daemon off;"]
