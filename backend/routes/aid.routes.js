// Aid Distribution Routes
const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const aidController = require('../controllers/aid.controller');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

const aidValidation = [
  body('aid_type').trim().notEmpty().withMessage('Aid type is required').isLength({ max: 100 }),
  body('quantity').notEmpty().withMessage('Quantity is required').isFloat({ min: 0.01 }).withMessage('Quantity must be greater than 0'),
  body('distribution_date').notEmpty().withMessage('Distribution date is required').isISO8601().withMessage('Invalid date format'),
  body('distributed_by').trim().notEmpty().withMessage('Distributed by is required').isLength({ max: 100 }),
  body('camp_id').notEmpty().withMessage('Camp ID is required').isInt().withMessage('Camp ID must be an integer')
];

const updateValidation = [
  body('aid_type').optional().trim().isLength({ max: 100 }),
  body('quantity').optional().isFloat({ min: 0.01 }),
  body('distribution_date').optional().isISO8601(),
  body('distributed_by').optional().trim().isLength({ max: 100 }),
  body('camp_id').optional().isInt()
];

router.get('/', authenticate, aidController.getAll);
router.get('/stats', authenticate, aidController.getStats);
router.get('/:id', authenticate, param('id').isInt(), validate([param('id')]), aidController.getById);
router.post('/', authenticate, authorize('Admin', 'NGO Staff'), validate(aidValidation), aidController.create);
router.put('/:id', authenticate, authorize('Admin', 'NGO Staff'), param('id').isInt(), validate([...updateValidation, param('id')]), aidController.update);
router.delete('/:id', authenticate, authorize('Admin'), param('id').isInt(), validate([param('id')]), aidController.delete);

module.exports = router;
