FROM oven/bun:1-alpine

WORKDIR /app

COPY package.json ./
RUN bun install --production

COPY src ./src

ENV NODE_ENV=production
ENV PORT=8899
ENV MANAGER_DB_PATH=/data/manager.db

RUN mkdir -p /data

EXPOSE 8899

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8899/health || exit 1

CMD ["bun", "run", "src/index.ts"]
