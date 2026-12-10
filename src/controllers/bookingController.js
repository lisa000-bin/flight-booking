const prisma = require('../config/db');

exports.create = async (req, res) => {
  const { flightId } = req.body;
  const userId = req.user.id;

  // Транзакция: проверяем места + создаем бронь + увеличиваем bookedCount
  const booking = await prisma.$transaction(async (tx) => {
    const flight = await tx.flight.findUnique({ where: { id: flightId } });
    if (!flight) throw Object.assign(new Error('Рейс не найден'), { status: 404 });
    if (flight.bookedCount >= flight.capacity) {
      throw Object.assign(new Error('Нет свободных мест'), { status: 400 });
    }

    const existing = await tx.booking.findUnique({ where: { userId_flightId: { userId, flightId } } });
    if (existing) throw Object.assign(new Error('Вы уже купили билет на этот рейс'), { status: 409 });

    const [newBooking] = await Promise.all([
      tx.booking.create({ data: { userId, flightId } }),
      tx.flight.update({ where: { id: flightId }, data: { bookedCount: { increment: 1 } } })
    ]);
    return newBooking;
  });

  res.status(201).json({ success: true, data: booking });
};

exports.list = async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const where = { userId: req.user.id };
  if (status) where.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await prisma.$transaction([
    prisma.booking.findMany({
      where, skip, take: Number(limit),
      include: { flight: true },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.booking.count({ where })
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) }
  });
};

exports.cancel = async (req, res) => {
  const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
  if (!booking) return res.status(404).json({ success: false, error: { message: 'Бронь не найдена' } });

  // Проверка владельца
  if (booking.userId !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ success: false, error: { message: 'Нет доступа' } });
  }
  if (booking.status === 'CANCELLED') {
    return res.status(400).json({ success: false, error: { message: 'Бронь уже отменена' } });
  }

  await prisma.$transaction([
    prisma.booking.update({ where: { id: booking.id }, data: { status: 'CANCELLED' } }),
    prisma.flight.update({ where: { id: booking.flightId }, data: { bookedCount: { decrement: 1 } } })
  ]);

  res.json({ success: true, data: { message: 'Бронь отменена' } });
};