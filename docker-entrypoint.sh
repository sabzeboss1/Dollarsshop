#!/bin/sh
set -e

if [ "${AUTO_DB_PUSH:-false}" = "true" ]; then
  echo "[entrypoint] Synchronizing Prisma schema with PostgreSQL..."
  prisma db push --skip-generate
fi

echo "[entrypoint] Starting Dollars Bijoux Next.js server on port ${PORT:-3000}..."
exec node server.js
