#!/usr/bin/env bash
# Membuat web online sementara dari laptop lewat Cloudflare Quick Tunnel (gratis, tanpa akun).
# Hanya web yang terbuka ke internet; FastAPI tetap di localhost. Ctrl+C mematikan semuanya.
set -euo pipefail
cd "$(dirname "$0")"
API=http://localhost:8000
WEB=http://127.0.0.1:3100
trap 'kill $(jobs -p) 2>/dev/null || true' EXIT

command -v cloudflared >/dev/null || { echo "cloudflared belum terpasang" >&2; exit 1; }
curl -s -o /dev/null $WEB && { echo "Port 3100 sudah dipakai" >&2; exit 1; }

if ! curl -sf -o /dev/null $API; then
  (cd ../skripsi-deteksi-penyakit-kulit &&
    CUDA_VISIBLE_DEVICES='' exec python3 -m uvicorn --app-dir server main:app --port 8000 --env-file .env) &
fi
bun run build
INFERENCE_API_URL=$API node_modules/.bin/next start -H 127.0.0.1 -p 3100 &
for url in $API $WEB/id; do
  curl -sf -o /dev/null --retry 60 --retry-delay 1 --retry-all-errors $url
done

echo "Bagikan alamat https://….trycloudflare.com di bawah ini. Tunggu 1-2 menit sebelum membukanya."
cloudflared tunnel --url $WEB
