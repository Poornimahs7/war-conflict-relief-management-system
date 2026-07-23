// Conflict Management Routes
const express = require('express');
const { body, param, query } = require('express-validator');
const router = express.Router();
const conflictController = require('../controllers/conflict.controller');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

const conflictValidation = [
  body('name').trim().notEmpty().withMessage('Conflict name is required').isLength({ max: 200 }),
  body('region').trim().notEmpty().withMessage('Region is required').isLength({ max: 100 }),
  body('country').trim().notEmpty().withMessage('Country is required').isLength({ max: 100 }),
  body('start_date').notEmpty().withMessage('Start date is required').isISO8601().withMessage('Invalid date format'),
  body('end_date').optional().isISO8601().withMessage('Invalid date format'),
  body('severity').trim().notEmpty().withMessage('Severity is required').isIn(['Low', 'Medium', 'High', 'Critical']).withMessage('Severity must be Low, Medium, High, or Critical'),
  body('status').trim().notEmpty().withMessage('Status is required').isIn(['Active', 'Resolved', 'Escalating', 'Contained']).withMessage('Invalid status'),
  body('affected_population').notEmpty().withMessage('Affected population is required').isInt({ min: 0 }).withMessage('Must be a positive integer')
];

const updateValidation = [
  body('name').optional().trim().isLength({ max: 200 }),
  body('region').optional().trim().isLength({ max: 100 }),
  body('country').optional().trim().isLength({ max: 100 }),
  body('start_date').optional().isISO8601(),
  body('end_date').optional().isISO8601(),
  body('severity').optional().trim().isIn(['Low', 'Medium', 'High', 'Critical']),
  body('status').optional().trim().isIn(['Active', 'Resolved', 'Escalating', 'Contained']),
  body('affected_population').optional().isInt({ min: 0 })
];

router.get('/', authenticate, conflictController.getAll);
router.get('/stats', authenticate, conflictController.getStats);
router.get('/:id', authenticate, param('id').isInt(), validate([param('id')]), conflictController.getById);
router.post('/', authenticate, authorize('Admin'), validate(conflictValidation), conflictController.create);
router.put('/:id', authenticate, authorize('Admin'), param('id').isInt(), validate([...updateValidation, param('id')]), conflictController.update);
router.delete('/:id', authenticate, authorize('Admin'), param('id').isInt(), validate([param('id')]), conflictController.delete);

module.exports = router;
