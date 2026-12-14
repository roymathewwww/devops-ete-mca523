FROM node:20-alpine

# Version is baked into the image at build time: docker build --build-arg APP_VERSION=2.0.0
ARG APP_VERSION=1.0.0
ENV APP_VERSION=${APP_VERSION} \
    NODE_ENV=production

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:3000/health || exit 1
USER node
CMD ["node", "server.js"]
