# syntax=docker/dockerfile:1

FROM node:20-alpine AS builder
WORKDIR /app

# Install frontend and backend dependencies
COPY client/package.json client/package-lock.json* ./client/
COPY server/package.json server/package-lock.json* ./server/

RUN cd client && npm install
RUN cd server && npm install

# Build frontend
COPY client ./client
RUN cd client && npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY server ./server
COPY --from=builder /app/client/dist ./server/client/dist

RUN cd server && npm install --production

EXPOSE 5000
CMD ["node", "server/server.js"]
