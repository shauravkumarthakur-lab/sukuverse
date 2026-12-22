FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production SUKU_DATA=/data
COPY package*.json ./
RUN npm ci --omit=dev && mkdir /data && chown node /data
COPY server ./server
COPY shared ./shared
COPY --from=build /app/dist ./dist
USER node
VOLUME /data
EXPOSE 4123
# with passwords given, "setup" creates missing accounts and never changes existing ones
CMD ["sh","-c","npm run setup && npm start"]
