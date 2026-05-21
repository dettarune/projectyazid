# ============================================================
# Stage 1: Builder
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
COPY src ./src
COPY tsconfig.json ./

ENV DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy"

RUN npx prisma generate
RUN npm run build

# ============================================================
# Stage 2: Production
# ============================================================
FROM node:20-alpine AS production

WORKDIR /app

COPY package*.json ./
# Install production deps + pastikan prisma CLI tersedia di node_modules
RUN npm ci --omit=dev && npm install --save-dev prisma@6

COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY prisma ./prisma
COPY --from=builder /app/dist ./dist

RUN mkdir -p public/images

EXPOSE 3000

# Pakai ./node_modules/.bin/prisma langsung — tidak perlu npx download
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node dist/index.js"]