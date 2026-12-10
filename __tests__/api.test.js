const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/db');
const bcrypt = require('bcryptjs');

let userToken, adminToken, flightId, bookingId, user2Token;

beforeAll(async () => {
  // Создаем пользователя
  const userRes = await request(app)
    .post('/api/auth/register')
    .send({ email: 'user@test.com', password: 'password123' });
  userToken = userRes.body.data.accessToken;

  // Второй пользователь
  const user2Res = await request(app)
    .post('/api/auth/register')
    .send({ email: 'user2@test.com', password: 'password123' });
  user2Token = user2Res.body.data.accessToken;

  // Создаем админа напрямую
  const hashed = await bcrypt.hash('admin123', 10);
  await prisma.user.create({ data: { email: 'admin@test.com', password: hashed, role: 'ADMIN' } });
  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@test.com', password: 'admin123' });
  adminToken = adminLogin.body.data.accessToken;

  // Создаем рейс
  const flightRes = await request(app)
    .post('/api/flights')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      flightNumber: 'SU100',
      fromCity: 'Moscow',
      toCity: 'Paris',
      departureAt: new Date(Date.now() + 86400000).toISOString(),
      price: 15000,
      capacity: 100
    });
  flightId = flightRes.body.data.id;
});

test('1. Регистрация: 201', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ email: 'new@test.com', password: 'password123' });
  expect(res.status).toBe(201);
  expect(res.body.data.accessToken).toBeDefined();
});

test('2. Логин: 200 + токены', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'user@test.com', password: 'password123' });
  expect(res.status).toBe(200);
  expect(res.body.data.accessToken).toBeDefined();
  expect(res.body.data.refreshToken).toBeDefined();
});

test('3. RBAC: USER не может создать рейс → 403', async () => {
  const res = await request(app)
    .post('/api/flights')
    .set('Authorization', `Bearer ${userToken}`)
    .send({ flightNumber: 'XX1', fromCity: 'A', toCity: 'B', departureAt: new Date().toISOString(), price: 100, capacity: 10 });
  expect(res.status).toBe(403);
});

test('4. ADMIN создает рейс: 201', async () => {
  const res = await request(app)
    .post('/api/flights')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ flightNumber: 'SU200', fromCity: 'SPB', toCity: 'London', departureAt: new Date().toISOString(), price: 20000, capacity: 50 });
  expect(res.status).toBe(201);
});

test('5. Фильтрация и пагинация', async () => {
  const res = await request(app).get('/api/flights?fromCity=Moscow&limit=1');
  expect(res.status).toBe(200);
  expect(res.body.data.length).toBeLessThanOrEqual(1);
  expect(res.body.pagination).toBeDefined();
});

test('6. USER покупает билет: 201', async () => {
  const res = await request(app)
    .post('/api/bookings')
    .set('Authorization', `Bearer ${userToken}`)
    .send({ flightId });
  expect(res.status).toBe(201);
  bookingId = res.body.data.id;

  const flight = await prisma.flight.findUnique({ where: { id: flightId } });
  expect(flight.bookedCount).toBe(1);
});

test('7. USER видит свои брони', async () => {
  const res = await request(app)
    .get('/api/bookings')
    .set('Authorization', `Bearer ${userToken}`);
  expect(res.status).toBe(200);
  expect(res.body.data.length).toBeGreaterThan(0);
});

test('8. USER2 не может отменить чужую бронь → 403', async () => {
  const res = await request(app)
    .delete(`/api/bookings/${bookingId}`)
    .set('Authorization', `Bearer ${user2Token}`);
  expect(res.status).toBe(403);
});

test('9. USER отменяет свою бронь: 200', async () => {
  const res = await request(app)
    .delete(`/api/bookings/${bookingId}`)
    .set('Authorization', `Bearer ${userToken}`);
  expect(res.status).toBe(200);
});

test('10. Без токена → 401', async () => {
  const res = await request(app).get('/api/bookings');
  expect(res.status).toBe(401);
});