# Official OmniRoute Cloud Production Container (cheaper-inference/OmniRoute)
FROM diegosouzapw/omniroute:latest

USER root

# Create and grant full permissions to data, config, and script directories
RUN mkdir -p /app/data /app/config /app/scripts && \
    chown -R node:node /app/data /app/config /app/scripts && \
    chmod -R 777 /app/data /app/config /app/scripts

# Copy self-hosted provider config and seed script
COPY config/self-hosted-providers.yaml /app/config/self-hosted-providers.yaml
COPY scripts/render/seed-flagship.mjs /app/scripts/seed-flagship.mjs
COPY scripts/render/docker-entrypoint.sh /app/docker-entrypoint.sh

RUN chmod +x /app/docker-entrypoint.sh && \
    chown -R node:node /app/scripts /app/config /app/docker-entrypoint.sh && \
    chmod 644 /app/config/self-hosted-providers.yaml

USER node

ENV PORT=10000
ENV HOSTNAME=0.0.0.0
ENV DATA_DIR=/app/data
ENV OMNIROUTE_SELF_HOSTED_PROVIDERS_FILE=/app/config/self-hosted-providers.yaml

EXPOSE 10000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node", "healthcheck.mjs"]

ENTRYPOINT ["/app/docker-entrypoint.sh"]
