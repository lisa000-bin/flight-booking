const prisma = require('../config/db');

exports.list = async (req, res) => {
  const { fromCity, toCity, date, page = 1, limit = 10 } = req.query;
  const where = {};
  if (fromCity) where.fromCity = { contains: fromCity, mode: 'insensitive' };
  if (toCity) where.toCity = { contains: toCity, mode: 'insensitive' };
  if (date) {
    const d = new Date(date);
    where.departureAt = { gte: new Date(d.setHours(0, 0, 0, 0)), lt: new Date(d.setHours(23, 59, 59, 999)) };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await prisma.$transaction([
    prisma.flight.findMany({ where, skip, take: Number(limit), orderBy: { departureAt: 'asc' } }),
    prisma.flight.count({ where })
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) }
  });
};

exports.create = async (req, res) => {
  const flight = await prisma.flight.create({ data: req.body });
  res.status(201).json({ success: true, data: flight });
};

exports.getOne = async (req, res) => {
  const flight = await prisma.flight.findUnique({ where: { id: req.params.id } });
  if (!flight) return res.status(404).json({ success: false, error: { message: 'Рейс не найден' } });
  res.json({ success: true, data: flight });
};

exports.update = async (req, res) => {
  const flight = await prisma.flight.update({ where: { id: req.params.id }, data: req.body });
  res.json({ success: true, data: flight });
};

exports.remove = async (req, res) => {
  await prisma.flight.delete({ where: { id: req.params.id } });
  res.status(204).send();
};