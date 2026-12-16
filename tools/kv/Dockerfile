FROM oven/bun:1-alpine
WORKDIR /app

COPY package.json bun.lock* ./
RUN bun install --production

COPY src/ ./src/

EXPOSE 3000
ENV PORT=3000

CMD ["bun", "run", "src/index.ts"]

# executa app sem privilegio (DS-0002)
RUN addgroup -g 10001 app && adduser -u 10001 -D -G app -s /bin/sh app \
  && mkdir -p /app/data && chown app:app /app/data
USER app
