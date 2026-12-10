/**
 * @swagger
 * /bookings:
 *   get:
 *     summary: Список моих бронирований
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список бронирований
 *       401:
 *         description: Не авторизован
 */

/**
 * @swagger
 * /bookings:
 *   post:
 *     summary: Купить билет
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [flightId]
 *             properties:
 *               flightId: { type: string }
 *     responses:
 *       201:
 *         description: Бронирование создано
 *       400:
 *         description: Нет свободных мест
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Рейс не найден
 */

/**
 * @swagger
 * /bookings/{id}:
 *   delete:
 *     summary: Отменить бронирование (только своё)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Бронирование отменено
 *       401:
 *         description: Не авторизован
 *       403:
 *         description: Это не ваше бронирование
 *       404:
 *         description: Бронирование не найдено
 */

const router = require('express').Router();
const ctrl = require('../controllers/bookingController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createBookingSchema } = require('../validators/schemas');

router.get('/', auth, ctrl.list);
router.post('/', auth, validate(createBookingSchema), ctrl.create);
router.delete('/:id', auth, ctrl.cancel);

module.exports = router;