# syntax=docker/dockerfile:1

FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
RUN npm run build

FROM maven:3.9.9-eclipse-temurin-17 AS backend-build
WORKDIR /app/backend
COPY backend/backend/pom.xml .
COPY backend/backend/src ./src
RUN mvn -B -DskipTests package

FROM nginx:1.27-alpine
RUN apk add --no-cache openjdk17-jre

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend-build /app/frontend/dist /usr/share/nginx/html
COPY --from=backend-build /app/backend/target/backend-1.0.0.jar /app/backend.jar

EXPOSE 80

CMD ["sh", "-c", "java -jar /app/backend.jar & exec nginx -g 'daemon off;'"]
