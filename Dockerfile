# Build: Bun installs the packages (bun.lock), Node builds the app
FROM node:24-slim AS build
COPY --from=oven/bun:1 /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app

# only runs again when the packages change
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --ignore-scripts

COPY . .
RUN npm run build

# Run: only Node and the finished app
FROM node:24-slim
ENV NODE_ENV=production PORT=3000
COPY --from=build /app/.output /app/.output

# The server keeps tails.db in the folder it's started from, so that folder is the volume
RUN mkdir /data && chown node:node /data
WORKDIR /data
VOLUME /data

USER node
EXPOSE 3000
CMD ["node", "/app/.output/server/index.mjs"]
