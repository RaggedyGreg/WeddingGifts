FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY backend ./backend
COPY tsconfig.json ./tsconfig.json

RUN npx prisma generate --schema=backend/prisma/schema.prisma \
    && chown -R node:node /app

ENV PORT=3000
EXPOSE 3000

USER node

CMD ["npm", "run", "server:start"]
