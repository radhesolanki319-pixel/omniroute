#!/bin/sh
set -e

# Run background seeder in container after OmniRoute server is healthy on port 10000
(
  echo "[Seed Worker] Waiting for OmniRoute server to boot..."
  for i in $(seq 1 60); do
    sleep 2
    if node /app/healthcheck.mjs >/dev/null 2>&1; then
      echo "[Seed Worker] OmniRoute server is healthy! Running flagship models seed..."
      if [ -f "/app/scripts/seed-flagship.mjs" ]; then
        node /app/scripts/seed-flagship.mjs || true
      fi
      echo "[Seed Worker] Seeding completed successfully."
      break
    fi
  done
) &

# Execute OmniRoute official entrypoint
exec /app/check-permissions.sh node dev/run-standalone.mjs
