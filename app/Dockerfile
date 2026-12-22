FROM node:26-slim AS base
WORKDIR /home/node
COPY package*.json ./
ENV PATH=/home/node/node_modules/.bin:$PATH
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm ci --no-audit --no-fund && npm cache clean --force
WORKDIR /home/node/app
COPY ./ ./

FROM base AS base-remote
ARG NEXT_PUBLIC_ENVIRONMENT
RUN echo "NEXT_PUBLIC_ENVIRONMENT=${NEXT_PUBLIC_ENVIRONMENT}" > /home/node/app/.env
RUN npm run build

FROM base AS image-development
CMD [ "npm", "run", "dev" ]

FROM node:26-slim AS image-production
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
WORKDIR /home/node
COPY --from=base-remote /home/node/app/.next/standalone ./
COPY --from=base-remote /home/node/app/.next/static ./app/.next/static
COPY --from=base-remote /home/node/app/public ./app/public
USER node
EXPOSE 3000
CMD [ "node", "app/server.js" ]
