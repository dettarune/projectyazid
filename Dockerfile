# ============================================================
# Stage 1: Builder
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies (termasuk devDeps untuk build TypeScript)
COPY package*.json ./
RUN npm ci

# Copy source code
COPY prisma ./prisma
COPY src ./src
COPY tsconfig.json ./

# Generate Prisma client
RUN npx prisma generate

# Compile TypeScript ke JavaScript
RUN npm run build

# ============================================================
# Stage 2: Production
# ============================================================
FROM node:20-alpine AS production

WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm ci --omit=dev

# Copy Prisma schema & generated client
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY prisma ./prisma

# Copy compiled output
COPY --from=builder /app/dist ./dist

# Buat folder untuk upload gambar
RUN mkdir -p public/images

# Expose port (sesuai PORT di .env = 3000)
EXPOSE 3000

# Jalankan migrasi DB lalu start aplikasi
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]