# ==============================================================================
# Dollars Bijoux SARL (DB INDUSTRY) — Production Multi-Stage Dockerfile
# Next.js 15 (standalone) + Prisma 6 + Sharp + Node 22 Slim
# ==============================================================================

FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ------------------------------------------------------------------------------
# 1. Dependencies stage
# ------------------------------------------------------------------------------
FROM base AS deps
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

# ------------------------------------------------------------------------------
# 2. Builder stage
# ------------------------------------------------------------------------------
FROM base AS builder
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Dummy build-time env values (real values are injected at runtime)
ARG NEXT_PUBLIC_SITE_URL=https://dollarsbijoux.catalogue.cm
ARG NEXT_PUBLIC_WHATSAPP_NUMBER=237694577671
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_WHATSAPP_NUMBER=${NEXT_PUBLIC_WHATSAPP_NUMBER}
ENV DATABASE_URL="postgresql://postgres:postgres@localhost:5432/dollarsbijoux?schema=public"

RUN npx prisma generate
RUN npm run build

# ------------------------------------------------------------------------------
# 3. Runner stage (minimal production image)
# ------------------------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*

RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs

# Copy standalone Next.js output & static assets
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy Prisma schema, scripts & generated runtime client
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma/client ./node_modules/@prisma/client

# Install Prisma CLI & tsx globally with all their dependencies (for db push & seed)
RUN npm install -g prisma@6.19.3 tsx@4.19.4 && npm cache clean --force

# Copy entrypoint script and ensure Unix LF line endings
COPY --chown=nextjs:nodejs docker-entrypoint.sh ./docker-entrypoint.sh
RUN sed -i 's/\r$//' ./docker-entrypoint.sh && chmod +x ./docker-entrypoint.sh

# Ensure writable upload directories (mount these as persistent volumes)
RUN mkdir -p /app/public/uploads /app/storage/uploads \
  && chown -R nextjs:nodejs /app/public/uploads /app/storage/uploads

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD curl -fsS http://127.0.0.1:3000/api/health || exit 1

ENTRYPOINT ["./docker-entrypoint.sh"]
