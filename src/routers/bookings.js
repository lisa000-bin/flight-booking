const router = require('express').Router();
const ctrl = require('../controllers/bookingController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createBookingSchema } = require('../validators/schemas');

router.get('/', auth, ctrl.list);
router.post('/', auth, validate(createBookingSchema), ctrl.create);
router.delete('/:id', auth, ctrl.cancel);

module.exports = router;
/**
 * @swagger
 * /bookings:
 *   get:
 *     summary: Мои бронирования
 *     tags: [Bookings]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Список броней }
 */
router.get('/', auth, ctrl.list);

/**
 * @swagger
 * /bookings:
 *   post:
 *     summary: Купить билет
 *     tags: [Bookings]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Бронь создана }
 */
router.post('/', auth, validate(createBookingSchema), ctrl.create);

/**
 * @swagger
 * /bookings/{id}:
 *   delete:
 *     summary: Отменить бронь (только свою)
 *     tags: [Bookings]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Отменено }
 */
router.delete('/:id', auth, ctrl.cancel);

module.exports = router;