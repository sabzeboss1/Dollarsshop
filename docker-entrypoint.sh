#!/bin/sh
set -e

if [ "${AUTO_DB_PUSH:-false}" = "true" ]; then
  echo "[entrypoint] Synchronizing Prisma schema with PostgreSQL..."
  node ./node_modules/prisma/build/index.js db push --skip-generate
fi

echo "[entrypoint] Starting Dollars Bijoux Next.js server on port ${PORT:-3000}..."
exec node server.js
