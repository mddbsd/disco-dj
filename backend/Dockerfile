# ============================================================
# DiscoDJ Backend - Dockerfile multi-stage
# ============================================================

# ---------- Stage 1: Build (Maven) ----------
FROM maven:3.9.9-eclipse-temurin-21 AS build

WORKDIR /app

# Copiar pom.xml primero para cachear dependencias
COPY pom.xml ./

# Descargar dependencias (cache layer)
RUN mvn dependency:go-offline -B

# Copiar el código fuente
COPY src/ ./src/

# Compilar y empaquetar (sin tests)
RUN mvn clean package -DskipTests -B

# ---------- Stage 2: Run (JRE Alpine) ----------
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Crear usuario no-root
RUN addgroup -S discodj && adduser -S discodj -G discodj

# Copiar el JAR desde la etapa de build
COPY --from=build /app/target/*.jar app.jar

# Healthcheck contra endpoint público
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
    CMD wget -qO- http://localhost:8080/api/public/discos || exit 1

# Cambiar a usuario no-root
USER discodj

# Puerto expuesto
EXPOSE 8080

# Entrypoint
ENTRYPOINT ["java", "-jar", "app.jar"]
