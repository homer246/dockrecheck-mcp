FROM node:22-alpine
WORKDIR /app
COPY . .
RUN node smoke-test.mjs
CMD ["node", "server/index.js"]
