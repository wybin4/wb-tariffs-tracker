FROM node:22-alpine AS deps-prod

WORKDIR /app

COPY ./package*.json .

RUN npm config set registry https://npm-mirror.gitverse.ru && \
    npm install --omit=dev

FROM deps-prod AS build

RUN npm config set registry https://npm-mirror.gitverse.ru && \
    npm install --include=dev

COPY tsconfig.json ./
COPY tsconfig.build.json ./

COPY . .

RUN npm run build

FROM node:22-alpine AS prod

WORKDIR /app

COPY --from=build /app/package*.json .
COPY --from=deps-prod /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 3000

CMD ["node", "dist/app.js"]