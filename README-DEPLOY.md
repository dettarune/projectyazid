# Deploy ta-inventory ke NAS dengan Docker

## Struktur folder di NAS

```
ta-inventory/          ← root project (copy semua file ke sini)
├── src/
├── prisma/
├── Dockerfile
├── docker-compose.yml
├── .env               ← isi dengan nilai asli, JANGAN di-commit
├── .dockerignore
├── package.json
├── tsconfig.json
└── data/              ← otomatis dibuat saat pertama run
    ├── postgres/      ← data PostgreSQL (persistent)
    └── images/        ← gambar upload (persistent)
```

---

## Langkah Deploy

### 1. Salin file ke NAS

Salin seluruh isi project (kecuali `node_modules` dan `dist`) ke folder di NAS kamu, misalnya:
```
/volume1/docker/ta-inventory/
```

### 2. Isi file `.env`

Edit `.env` sesuai dengan konfigurasi kamu:
- Ganti `BASE_URL` dengan IP atau domain NAS
- Isi `POSTGRES_PASSWORD` dengan password yang kuat
- Isi `JWT_SECRET` dengan string random panjang
- Isi kredensial Gmail dan Firebase

> **Tips generate JWT_SECRET:**
> ```bash
> openssl rand -hex 32
> ```

### 3. Build & Jalankan

Masuk ke terminal NAS (via SSH) lalu:

```bash
cd /volume1/docker/ta-inventory

# Build image dan jalankan semua service
docker compose up -d --build
```

### 4. Cek status

```bash
# Lihat status container
docker compose ps

# Lihat log aplikasi
docker compose logs -f app

# Lihat log database
docker compose logs -f postgres
```

### 5. Tes API

```bash
curl http://localhost:3000/health
# Expected: {"status":"success","statusCode":200,"message":"Api is running"}
```

---

## Perintah Berguna

| Perintah | Fungsi |
|---|---|
| `docker compose up -d` | Jalankan (tanpa rebuild) |
| `docker compose up -d --build` | Jalankan + rebuild image |
| `docker compose down` | Matikan semua service |
| `docker compose restart app` | Restart hanya aplikasi |
| `docker compose logs -f app` | Lihat log real-time |
| `docker compose exec app sh` | Masuk ke shell container |
| `docker compose exec postgres psql -U ta_user -d ta_inventory` | Akses PostgreSQL |

---

## Update Aplikasi

Saat ada perubahan kode:

```bash
docker compose down
docker compose up -d --build
```

Migrasi database baru akan otomatis dijalankan saat container start (`prisma migrate deploy`).

---

## Backup Data

Data penting tersimpan di folder `./data/`:

```bash
# Backup database
docker compose exec postgres pg_dump -U ta_user ta_inventory > backup-$(date +%Y%m%d).sql

# Restore database
docker compose exec -T postgres psql -U ta_user ta_inventory < backup-20260521.sql
```

Folder `./data/images/` berisi file gambar — backup manual atau sinkronisasi via rsync.

---

## Troubleshooting

### App gagal connect ke database
- Pastikan container `postgres` sudah `healthy` sebelum `app` start
- Cek `DATABASE_URL` di `.env` — `hostname` harus `postgres` (nama service)

### Gambar tidak tersimpan
- Pastikan folder `./data/images/` ada dan writable
- Cek volume di `docker-compose.yml`

### Port sudah terpakai
- Ganti `PORT` di `.env` ke port lain, misalnya `3001`

### Firebase error
- Pastikan `FIREBASE_PRIVATE_KEY` diapit tanda kutip dan `\n` masih literal
