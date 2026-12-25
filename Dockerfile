FROM node:22-slim

WORKDIR /app

COPY index.html styles.css puzzles.js app.js config.js server.js ./
COPY vendor ./vendor

ENV NODE_ENV=production
EXPOSE 8080

CMD ["node", "server.js"]
