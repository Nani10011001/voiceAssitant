FROM node:20 

WORKDIR /backend-voiceAssitant

COPY packages*.json ./

RUN npm install

COPY . .
EXPOSE 4000

CMD [ "npm", "start" ]