# syntax=docker/dockerfile:1

FROM node:20-slim AS base
WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

FROM base AS deps
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_OUTPUT=standalone
ENV DATABASE_URL="file:/app/data/build.db"
ENV SESSION_SECRET="build-only-secret-not-used-at-runtime"
RUN npx prisma generate && npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_OUTPUT=standalone
ENV DATABASE_URL="file:/app/data/prod.db"
ENV UPLOAD_DIR="/app/data/uploads"
ENV SCRAPE_INTERVAL_HOURS="6"
ENV PORT=3000

COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/lib ./lib

RUN mkdir -p /app/data/uploads

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx prisma/seed.ts && HOSTNAME=0.0.0.0 node server.js"]
