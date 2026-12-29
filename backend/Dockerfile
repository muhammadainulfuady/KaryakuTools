# Stage 1: Build TypeScript & prune devDependencies
FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json ./
COPY src ./src

RUN npm run build && npm prune --omit=dev

# Stage 2: Production runtime with yt-dlp, ffmpeg & non-root user
FROM node:22-bookworm-slim AS runner

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    ffmpeg \
    python3 \
    python3-pip \
  && pip3 install --no-cache-dir --break-system-packages "yt-dlp[default,curl-cffi]" \
  && apt-get purge -y --auto-remove python3-pip \
  && rm -rf /var/lib/apt/lists/*

RUN groupadd --system --gid 1001 karyaku \
  && useradd --system --uid 1001 --gid karyaku --create-home karyaku

WORKDIR /app

COPY --from=builder --chown=karyaku:karyaku /app/package.json ./package.json
COPY --from=builder --chown=karyaku:karyaku /app/node_modules ./node_modules
COPY --from=builder --chown=karyaku:karyaku /app/dist ./dist

RUN mkdir -p /tmp/karyakutools-dl && chown -R karyaku:karyaku /tmp/karyakutools-dl

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    YTDLP_BIN=/usr/local/bin/yt-dlp \
    FFMPEG_BIN=/usr/bin/ffmpeg

USER karyaku

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/v1/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/index.js"]
