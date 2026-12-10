const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');
const redis = require('../config/redis');

exports.register = async (req, res) => {
  const { email, password } = req.body;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ success: false, error: { message: 'Email уже занят' } });

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, password: hashed } });

  const tokens = generateTokens({ id: user.id, role: user.role });
  res.status(201).json({ success: true, data: { user: { id: user.id, email, role: user.role }, ...tokens } });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ success: false, error: { message: 'Неверные учетные данные' } });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ success: false, error: { message: 'Неверные учетные данные' } });

  const tokens = generateTokens({ id: user.id, role: user.role });
  res.json({ success: true, data: { user: { id: user.id, email, role: user.role }, ...tokens } });
};

exports.refresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ success: false, error: { message: 'Refresh токен не передан' } });

  try {
    const { verifyRefreshToken } = require('../utils/jwt');
    const payload = verifyRefreshToken(refreshToken);
    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    if (!user) return res.status(401).json({ success: false, error: { message: 'Пользователь не найден' } });

    const tokens = generateTokens({ id: user.id, role: user.role });
    res.json({ success: true, data: tokens });
  } catch (e) {
    res.status(401).json({ success: false, error: { message: 'Невалидный refresh токен' } });
  }
};

exports.logout = async (req, res) => {
  const header = req.headers.authorization;
  if (header) {
    const token = header.split(' ')[1];
    await redis.set(`blacklist:${token}`, '1', 'EX', 60 * 60 * 24);
  }
  res.json({ success: true, data: { message: 'Выход выполнен' } });
};

exports.me = async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true, role: true, createdAt: true }
  });
  res.json({ success: true, data: user });
};

function generateTokens(payload) {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload)
  };
}