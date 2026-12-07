# --- Traemos el binario estático de Caddy ---
FROM caddy:2-alpine AS caddy

# --- Imagen principal del backend (Bun + Elysia) ---
FROM oven/bun:1.2

WORKDIR /app

# Caddy dentro del mismo contenedor para exponer un único puerto público.
COPY --from=caddy /usr/bin/caddy /usr/bin/caddy

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
RUN mkdir -p uploads/houses && bunx prisma generate && chmod +x /app/start.sh

# Render inyecta PORT (default 10000). Caddy lo usa como puerto público.
ENV GATEWAY_PORT=10000
EXPOSE 10000

CMD ["sh", "/app/start.sh"]
