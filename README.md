# Flight Booking API

Сервис бронирования авиабилетов с JWT-аутентификацией, ролевой моделью и Docker.

## Стек
- Node.js + Express
- PostgreSQL + Prisma ORM
- Redis (кэш + blacklist токенов)
- JWT (access + refresh)
- Jest + Supertest
- Swagger
- Docker Compose

## Быстрый старт

```bash
docker-compose up -d