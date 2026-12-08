#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo "MoneyNest Demo (LOCAL DEVELOPMENT ONLY)"
echo "This package includes publicly known demo credentials and fictional finance records."
command -v python3 >/dev/null || { echo "Python 3.11+ is required."; exit 1; }
command -v npm >/dev/null || { echo "Node.js 22 and npm are required."; exit 1; }

if [ ! -x "Backend/.venv/bin/python" ]; then
  python3 -m venv "Backend/.venv"
fi
Backend/.venv/bin/python -m pip install -r Backend/requirements.txt
if [ ! -f "Backend/moneynest.db" ]; then
  Backend/.venv/bin/python Backend/seed_demo.py
fi
if [ ! -f "Backend/.env" ]; then cp Backend/.env.example Backend/.env; fi
if [ ! -f "Frontend/.env.local" ]; then cp Frontend/.env.example Frontend/.env.local; fi
if [ ! -d "Frontend/node_modules/next" ]; then (cd Frontend && npm ci); fi

echo "API: http://localhost:8000/health"
echo "Web: http://localhost:3000"
echo "Demo login: durgam@gmail.com / 12345678"
(cd Backend && .venv/bin/python -m uvicorn app.main:app --reload --port 8000) &
api_pid=$!
trap 'kill "$api_pid" 2>/dev/null || true' EXIT INT TERM
cd Frontend
npm run dev
