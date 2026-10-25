#!/bin/sh
set -e

echo "[OmniRoute Cloud Entrypoint] Starting official OmniRoute container..."

# Run permission check if it exists
if [ -f "/app/check-permissions.sh" ]; then
  /app/check-permissions.sh || true
fi

# Run seed script for the 107 Flagship Models
if [ -f "/app/scripts/seed-flagship.mjs" ]; then
  node /app/scripts/seed-flagship.mjs || true
fi

# Execute the standalone Next.js server
echo "[OmniRoute Cloud Entrypoint] Launching OmniRoute standalone runtime on port ${PORT:-10000}..."
exec node dev/run-standalone.mjs
