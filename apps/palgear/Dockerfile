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
RUN pnpm install migrate-mongo --global
COPY . .
RUN turbo prune @haivivi/palgear --docker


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
    pnpm install --ignore-scripts

# Build the project
COPY --from=builder /app/out/full/ .

RUN corepack enable pnpm && pnpm run build



# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

COPY --from=installer /app .
COPY --from=builder /app/ssl ./ssl

EXPOSE 9527
ENV PORT 9527

CMD node apps/palgear/dist/main
