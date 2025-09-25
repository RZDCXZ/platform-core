FROM node:20-alpine AS base
RUN npm i -g corepack@0.31.0

# Install dependencies only when needed
FROM base AS builder
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk update
RUN apk add --no-cache libc6-compat
# Set working directory
WORKDIR /app
ENV SHELL=/bin/sh
ENV ENV=/etc/profile
RUN corepack enable pnpm
RUN pnpm setup
RUN pnpm config set global-bin-dir /usr/local/bin
ENV PATH=$PATH:/usr/local/bin
RUN pnpm install turbo --global
COPY . .
RUN turbo prune @haivivi/portal-web --docker


# Add lockfile and package.json's of isolated subworkspace
FROM base AS installer
ENV CI=true
RUN apk update
RUN apk add --no-cache libc6-compat
WORKDIR /app

# First install dependencies (as they change less often)
COPY --from=builder /app/out/json/ .
RUN corepack enable pnpm
RUN --mount=type=secret,id=github_token \
    GITHUB_TOKEN=$(cat /run/secrets/github_token) \
    pnpm install --frozen-lockfile --ignore-scripts

# Build the project
COPY --from=builder /app/out/full/ .
ENV NEXT_DISABLE_ESLINT=true
RUN corepack enable pnpm && pnpm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
# Uncomment the following line in case you want to disable telemetry during runtime.
# ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
USER nextjs

COPY --from=installer --chown=nextjs:nodejs /app/apps/portal-web/.next/standalone ./
COPY --from=installer --chown=nextjs:nodejs /app/apps/portal-web/.next/static ./apps/portal-web/.next/static
COPY --from=installer --chown=nextjs:nodejs /app/apps/portal-web/public ./apps/portal-web/public

EXPOSE 3000
ENV PORT 3000

CMD HOSTNAME="0.0.0.0" node apps/portal-web/server.js
