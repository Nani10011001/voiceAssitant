FROM node:20 AS build

WORKDIR /frontend-voiceAssitant

COPY packages*.json ./

RUN npm install
COPY . .

RUN npm run build

FROM nginx:alpine
WORKDIR /usr/share/nginx/html

# Copy built files from stage 1
COPY --from=build /frontend-voiceAssitant/dist .

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
