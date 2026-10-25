#!/bin/sh

# Attempt seeding without failing container boot
if [ -f "/app/scripts/seed-flagship.mjs" ]; then
  node /app/scripts/seed-flagship.mjs || true
fi

# Hand over execution to OmniRoute official permission checker and standalone runtime
exec /app/check-permissions.sh node dev/run-standalone.mjs
