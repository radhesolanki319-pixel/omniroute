# ── OmniRoute Cloud Production Container ────────────────────────────────────
# Built on official diegosouzapw/omniroute:latest distribution (cheaper-inference/OmniRoute)
FROM diegosouzapw/omniroute:latest

USER root

# Ensure data directory exists with correct node permissions
RUN mkdir -p /app/data && chown -R node:node /app/data

# Copy pre-configured 107 Flagship Models configuration & seed script
COPY scripts/render/seed-flagship.mjs /app/scripts/seed-flagship.mjs
COPY scripts/render/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

USER node

# Environment Defaults for Render Cloud Deployment
ENV PORT=10000
ENV HOSTNAME=0.0.0.0
ENV DATA_DIR=/app/data

EXPOSE 10000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node", "healthcheck.mjs"]

ENTRYPOINT ["/app/docker-entrypoint.sh"]
