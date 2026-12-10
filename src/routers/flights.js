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
/**
 * @swagger
 * /flights:
 *   get:
 *     summary: Список рейсов (фильтрация + пагинация)
 *     tags: [Flights]
 *     parameters:
 *       - { in: query, name: fromCity, schema: { type: string } }
 *       - { in: query, name: toCity, schema: { type: string } }
 *       - { in: query, name: date, schema: { type: string, format: date } }
 *       - { in: query, name: page, schema: { type: integer, default: 1 } }
 *       - { in: query, name: limit, schema: { type: integer, default: 10 } }
 *     responses:
 *       200: { description: Список рейсов }
 */
router.get('/', ctrl.list);

/**
 * @swagger
 * /flights:
 *   post:
 *     summary: Создать рейс (ADMIN)
 *     tags: [Flights]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Рейс создан }
 */
router.post('/', auth, rbac('ADMIN'), validate(createFlightSchema), ctrl.create);

/**
 * @swagger
 * /flights/{id}:
 *   get:
 *     summary: Получить рейс
 *     tags: [Flights]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Рейс }
 */
router.get('/:id', ctrl.getOne);

/**
 * @swagger
 * /flights/{id}:
 *   put:
 *     summary: Обновить рейс (ADMIN)
 *     tags: [Flights]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Обновленный рейс }
 */
router.put('/:id', auth, rbac('ADMIN'), ctrl.update);

/**
 * @swagger
 * /flights/{id}:
 *   delete:
 *     summary: Удалить рейс (ADMIN)
 *     tags: [Flights]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       204: { description: Удалено }
 */
router.delete('/:id', auth, rbac('ADMIN'), ctrl.remove);

module.exports = router;