FROM node:20-alpine

WORKDIR /app

# Копируем package.json и устанавливаем зависимости ПЕРВЫМИ (кэш слоёв)
COPY package*.json ./
RUN npm install --production=false

# Копируем остальной код
COPY . .

EXPOSE 3001

CMD ["sh", "-c", "chmod +x prisma/migrate.sh && ./prisma/migrate.sh && npm start"]