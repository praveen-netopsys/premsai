$ErrorActionPreference = "Stop"

Write-Host "=== Seaesta Platform Plesk (Windows) Build & Deploy ===" -ForegroundColor Cyan

# 1. Install backend dependencies & run root build (uses prebuilt frontend/dist if present)
npm --prefix backend install
npm run build

# 3. Ensure uploads & tmp directories exist
New-Item -ItemType Directory -Force -Path "backend\uploads" | Out-Null
New-Item -ItemType Directory -Force -Path "tmp" | Out-Null

Write-Host "=== Plesk build complete! Startup file: server.js ===" -ForegroundColor Green
