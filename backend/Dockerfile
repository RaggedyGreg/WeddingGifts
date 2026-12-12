FROM node:22-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml package-lock.json* ./
RUN npm install
COPY . .
RUN npx prisma generate
EXPOSE 3000
CMD ["sh", "-c", "npm run db:migrate:deploy && npm run db:seed && npm run server:start"]
