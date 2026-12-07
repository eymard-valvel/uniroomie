# --- Traemos el binario estático de Caddy ---
FROM caddy:2-alpine AS caddy

# --- Imagen principal del backend (Bun + Elysia) ---
FROM oven/bun:1.2

WORKDIR /app

# Instalamos OpenSSL para evitar warnings de Prisma en Debian
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

# Caddy dentro del mismo contenedor para exponer un único puerto público.
COPY --from=caddy /usr/bin/caddy /usr/bin/caddy

# Copiamos package.json, bun.lock Y la carpeta prisma ANTES de bun install
# para que el script postinstall ("bunx prisma generate") encuentre schema.prisma
COPY package.json bun.lock ./
COPY prisma ./prisma
RUN bun install --frozen-lockfile

COPY . .
RUN mkdir -p uploads/houses && chmod +x /app/start.sh

# Render inyecta PORT (default 10000). Caddy lo usa como puerto público.
ENV GATEWAY_PORT=10000
EXPOSE 10000

CMD ["sh", "/app/start.sh"]