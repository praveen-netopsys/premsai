#!/usr/bin/env bash
set -euo pipefail

echo "=== Seaesta Platform Plesk Build & Deploy ==="

# 1. Install backend & frontend dependencies
npm --prefix backend install
npm --prefix frontend install

# 2. Generate Prisma Client & build React frontend
npm --prefix backend run prisma:generate
npm --prefix frontend run build

# 3. Ensure uploads directory exists
mkdir -p backend/uploads

# 4. Touch Plesk Passenger restart trigger if present
mkdir -p tmp
touch tmp/restart.txt

echo "=== Plesk build complete! Start app with: node server.js ==="
