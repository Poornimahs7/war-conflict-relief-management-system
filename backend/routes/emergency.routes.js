// Emergency Request Routes
const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const emergencyController = require('../controllers/emergency.controller');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

const emergencyValidation = [
  body('request_type').trim().notEmpty().withMessage('Request type is required').isLength({ max: 100 }),
  body('urgency_level').trim().notEmpty().withMessage('Urgency level is required').isIn(['Low', 'Medium', 'High', 'Critical']).withMessage('Invalid urgency level'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters'),
  body('request_date').notEmpty().withMessage('Request date is required').isISO8601().withMessage('Invalid date format'),
  body('status').trim().notEmpty().withMessage('Status is required').isIn(['Pending', 'In Progress', 'Resolved', 'Cancelled']).withMessage('Invalid status'),
  body('camp_id').notEmpty().withMessage('Camp ID is required').isInt().withMessage('Camp ID must be an integer')
];

const updateValidation = [
  body('request_type').optional().trim().isLength({ max: 100 }),
  body('urgency_level').optional().trim().isIn(['Low', 'Medium', 'High', 'Critical']),
  body('description').optional().trim().isLength({ min: 10, max: 1000 }),
  body('request_date').optional().isISO8601(),
  body('status').optional().trim().isIn(['Pending', 'In Progress', 'Resolved', 'Cancelled']),
  body('camp_id').optional().isInt()
];

router.get('/', authenticate, emergencyController.getAll);
router.get('/high-priority', authenticate, emergencyController.getHighPriority);
router.get('/stats', authenticate, emergencyController.getStats);
router.get('/:id', authenticate, param('id').isInt(), validate([param('id')]), emergencyController.getById);
router.post('/', authenticate, authorize('Admin', 'NGO Staff', 'Volunteer'), validate(emergencyValidation), emergencyController.create);
router.put('/:id', authenticate, authorize('Admin', 'NGO Staff'), param('id').isInt(), validate([...updateValidation, param('id')]), emergencyController.update);
router.delete('/:id', authenticate, authorize('Admin'), param('id').isInt(), validate([param('id')]), emergencyController.delete);

module.exports = router;
