FROM node:22-slim AS base
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    openssl \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY . .

# Switch to PostgreSQL schema and generate client + Next.js build
RUN node scripts/switch-db-provider.mjs postgres && npx prisma generate && npm run build

EXPOSE 3030
ENV PORT=3030
ENV NODE_ENV=production

CMD ["sh", "-c", "npx prisma db push && npm run start"]
