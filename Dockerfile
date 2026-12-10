FROM node:24.15.0 AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY angular.json tsconfig*.json ./
COPY src/ src/
COPY public/ public/
RUN npm run build -- --configuration production

FROM ghcr.io/nginx/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/Deplyn-Frontend/browser/ /usr/share/nginx/html/
