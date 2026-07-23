// Relief Camp Routes
const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const campController = require('../controllers/camp.controller');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

const campValidation = [
  body('name').trim().notEmpty().withMessage('Camp name is required').isLength({ max: 200 }),
  body('location').trim().notEmpty().withMessage('Location is required').isLength({ max: 200 }),
  body('capacity').notEmpty().withMessage('Capacity is required').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('current_occupancy').optional().isInt({ min: 0 }).withMessage('Occupancy cannot be negative'),
  body('medical_support').optional().isBoolean(),
  body('food_supply_status').trim().notEmpty().withMessage('Food supply status is required').isIn(['Adequate', 'Low', 'Critical', 'None']).withMessage('Invalid food supply status'),
  body('conflict_id').notEmpty().withMessage('Conflict ID is required').isInt().withMessage('Conflict ID must be an integer')
];

const updateValidation = [
  body('name').optional().trim().isLength({ max: 200 }),
  body('location').optional().trim().isLength({ max: 200 }),
  body('capacity').optional().isInt({ min: 1 }),
  body('current_occupancy').optional().isInt({ min: 0 }),
  body('medical_support').optional().isBoolean(),
  body('food_supply_status').optional().trim().isIn(['Adequate', 'Low', 'Critical', 'None']),
  body('conflict_id').optional().isInt()
];

router.get('/', authenticate, campController.getAll);
router.get('/stats', authenticate, campController.getStats);
router.get('/:id', authenticate, param('id').isInt(), validate([param('id')]), campController.getById);
router.post('/', authenticate, authorize('Admin', 'NGO Staff'), validate(campValidation), campController.create);
router.put('/:id', authenticate, authorize('Admin', 'NGO Staff'), param('id').isInt(), validate([...updateValidation, param('id')]), campController.update);
router.delete('/:id', authenticate, authorize('Admin'), param('id').isInt(), validate([param('id')]), campController.delete);

module.exports = router;
