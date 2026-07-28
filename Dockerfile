# ---- BUILD STAGE ----
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --silent
COPY . .
RUN npm run build

# ---- RUNTIME STAGE ----
FROM nginx:alpine

# Archivos del sitio
COPY --from=build /app/dist/ /usr/share/nginx/html/

COPY default.conf /etc/nginx/conf.d/default.conf
COPY env.sh /docker-entrypoint.d/40-generate-env.sh

# 🔧 Normalizar fin de línea (CRLF -> LF) y dar permisos
RUN sed -i 's/\r$//' /docker-entrypoint.d/40-generate-env.sh \
 && chmod +x /docker-entrypoint.d/40-generate-env.sh

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]