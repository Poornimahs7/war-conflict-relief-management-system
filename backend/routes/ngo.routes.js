// NGO Routes
const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const ngoController = require('../controllers/ngo.controller');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

const ngoValidation = [
  body('ngo_name').trim().notEmpty().withMessage('NGO name is required').isLength({ max: 200 }),
  body('contact_email').trim().notEmpty().withMessage('Contact email is required').isEmail().withMessage('Invalid email format').normalizeEmail().isLength({ max: 100 }),
  body('phone').trim().notEmpty().withMessage('Phone is required').isLength({ max: 20 }),
  body('focus_area').trim().notEmpty().withMessage('Focus area is required').isLength({ max: 255 })
];

const updateValidation = [
  body('ngo_name').optional().trim().isLength({ max: 200 }),
  body('contact_email').optional().trim().isEmail().normalizeEmail().isLength({ max: 100 }),
  body('phone').optional().trim().isLength({ max: 20 }),
  body('focus_area').optional().trim().isLength({ max: 255 })
];

router.get('/', authenticate, ngoController.getAll);
router.get('/stats', authenticate, ngoController.getStats);
router.get('/:id', authenticate, param('id').isInt(), validate([param('id')]), ngoController.getById);
router.post('/', authenticate, authorize('Admin'), validate(ngoValidation), ngoController.create);
router.put('/:id', authenticate, authorize('Admin', 'NGO Staff'), param('id').isInt(), validate([...updateValidation, param('id')]), ngoController.update);
router.delete('/:id', authenticate, authorize('Admin'), param('id').isInt(), validate([param('id')]), ngoController.delete);

module.exports = router;
