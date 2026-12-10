#!/bin/sh
echo "Waiting for database..."
until nc -z db 5432; do
  sleep 2
done
echo "Database is ready! Running migrations..."
npx prisma migrate dev --name init
npx prisma db seed
echo "Migrations complete!"