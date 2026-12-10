const router = require('express').Router();
const ctrl = require('../controllers/bookingController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createBookingSchema } = require('../validators/schemas');
router.get('/', auth, ctrl.list);
router.post('/', auth, validate(createBookingSchema), ctrl.create);
router.delete('/:id', auth, ctrl.cancel);
module.exports = router;