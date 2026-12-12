# syntax=docker/dockerfile:1
# One container: Express serves the API and the built SPA.
# Cloud Run injects PORT (8080 by default); server/index.ts listens on it.

FROM node:24-alpine AS build
WORKDIR /app

# Vite inlines VITE_* values at build time, so the Maps key has to exist here and
# not only at runtime. It is a public browser key: restrict it by HTTP referrer
# and to the Weather API in Google Cloud.
ARG VITE_GOOGLE_MAPS_API_KEY=""
ENV VITE_GOOGLE_MAPS_API_KEY=$VITE_GOOGLE_MAPS_API_KEY

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html tsconfig.json vite.config.ts ./
COPY src ./src
COPY firebase-applet-config.json ./
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Only the four packages the server imports; the browser bundle is already built.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist
COPY server ./server

USER node
EXPOSE 8080
CMD ["node", "server/index.ts"]
