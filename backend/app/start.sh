#!/bin/sh
set -e

# Puerto público único (Render inyecta PORT=10000 por defecto).
export GATEWAY_PORT="${GATEWAY_PORT:-${PORT:-10000}}"
# Puertos internos donde corren Elysia y Socket.IO.
export API_PORT="${API_PORT:-3000}"
export WS_PORT="${WS_PORT:-3001}"

# Sincroniza el esquema actual de Prisma con la BD (crea/actualiza tablas).
# Usamos db push porque las migraciones del repo están incompletas.
# Forzamos la conexión directa (DIRECT_URL) para DDL, evitando el pooler.
echo "[start] Sincronizando esquema de Prisma (db push)..."
DATABASE_URL="${DIRECT_URL:-$DATABASE_URL}" bunx prisma db push --skip-generate

echo "[start] Gateway HTTP en :${GATEWAY_PORT} -> API :${API_PORT}, WS :${WS_PORT}"

# Caddy en segundo plano usando el Caddyfile (expande {$GATEWAY_PORT}).
caddy run --config /app/Caddyfile --adapter caddyfile &

# Elysia en primer plano (mantiene el contenedor vivo).
exec bun run src/index.ts
