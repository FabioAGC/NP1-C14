FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

# Set environment variable to prevent closing immediately in some environments
ENV CI=true

CMD ["npm", "start"]
