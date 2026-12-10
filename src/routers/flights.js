/**
 * @swagger
 * /flights:
 *   get:
 *     summary: Список рейсов с фильтрацией и пагинацией
 *     tags: [Flights]
 *     parameters:
 *       - in: query
 *         name: fromCity
 *         schema: { type: string }
 *       - in: query
 *         name: toCity
 *         schema: { type: string }
 *       - in: query
 *         name: date
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Список рейсов
 */

/**
 * @swagger
 * /flights/{id}:
 *   get:
 *     summary: Получить рейс по ID
 *     tags: [Flights]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Данные рейса
 *       404:
 *         description: Рейс не найден
 */

/**
 * @swagger
 * /flights:
 *   post:
 *     summary: Создать рейс (только ADMIN)
 *     tags: [Flights]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [flightNumber, fromCity, toCity, departureAt, price, capacity]
 *             properties:
 *               flightNumber: { type: string }
 *               fromCity: { type: string }
 *               toCity: { type: string }
 *               departureAt: { type: string, format: date-time }
 *               price: { type: number }
 *               capacity: { type: integer }
 *     responses:
 *       201:
 *         description: Рейс создан
 *       401:
 *         description: Не авторизован
 *       403:
 *         description: Нет прав ADMIN
 */

/**
 * @swagger
 * /flights/{id}:
 *   put:
 *     summary: Обновить рейс (только ADMIN)
 *     tags: [Flights]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               flightNumber: { type: string }
 *               fromCity: { type: string }
 *               toCity: { type: string }
 *               departureAt: { type: string, format: date-time }
 *               price: { type: number }
 *               capacity: { type: integer }
 *     responses:
 *       200:
 *         description: Рейс обновлён
 *       401:
 *         description: Не авторизован
 *       403:
 *         description: Нет прав ADMIN
 *       404:
 *         description: Рейс не найден
 */

/**
 * @swagger
 * /flights/{id}:
 *   delete:
 *     summary: Удалить рейс (только ADMIN)
 *     tags: [Flights]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Рейс удалён
 *       401:
 *         description: Не авторизован
 *       403:
 *         description: Нет прав ADMIN
 *       404:
 *         description: Рейс не найден
 */

const router = require('express').Router();
const ctrl = require('../controllers/flightController');
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { createFlightSchema } = require('../validators/schemas');

router.get('/', ctrl.list);
router.post('/', auth, rbac('ADMIN'), validate(createFlightSchema), ctrl.create);
router.get('/:id', ctrl.getOne);
router.put('/:id', auth, rbac('ADMIN'), ctrl.update);
router.delete('/:id', auth, rbac('ADMIN'), ctrl.remove);

module.exports = router;