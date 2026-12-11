$ErrorActionPreference = "Stop"

Write-Host "=== Seaesta Platform Plesk (Windows) Build & Deploy ===" -ForegroundColor Cyan

# 1. Install backend & frontend dependencies
npm --prefix backend install
npm --prefix frontend install

# 2. Generate Prisma Client & build React frontend
npm --prefix backend run prisma:generate
npm --prefix frontend run build

# 3. Ensure uploads & tmp directories exist
New-Item -ItemType Directory -Force -Path "backend\uploads" | Out-Null
New-Item -ItemType Directory -Force -Path "tmp" | Out-Null

Write-Host "=== Plesk build complete! Startup file: server.js ===" -ForegroundColor Green
