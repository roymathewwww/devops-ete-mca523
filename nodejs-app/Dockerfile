FROM node:20-alpine
LABEL maintainer="Roy Mathew"
LABEL description="DevOps ETE Q3 - Node.js item manager"

WORKDIR /app

COPY app/package*.json ./
RUN npm ci --omit=dev

COPY app/ .

ENV NODE_ENV=production
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO- http://localhost:4000/health || exit 1

USER node
CMD ["node", "server.js"]
