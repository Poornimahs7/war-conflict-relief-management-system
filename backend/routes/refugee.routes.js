// Refugee Routes
const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const refugeeController = require('../controllers/refugee.controller');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

const refugeeValidation = [
  body('full_name').trim().notEmpty().withMessage('Full name is required').isLength({ max: 100 }),
  body('age').notEmpty().withMessage('Age is required').isInt({ min: 0, max: 150 }).withMessage('Age must be between 0 and 150'),
  body('gender').trim().notEmpty().withMessage('Gender is required').isIn(['Male', 'Female', 'Other', 'Prefer not to say']).withMessage('Invalid gender'),
  body('origin_region').trim().notEmpty().withMessage('Origin region is required').isLength({ max: 100 }),
  body('health_status').trim().notEmpty().withMessage('Health status is required').isIn(['Good', 'Fair', 'Poor', 'Critical']).withMessage('Invalid health status'),
  body('camp_id').notEmpty().withMessage('Camp ID is required').isInt().withMessage('Camp ID must be an integer')
];

const updateValidation = [
  body('full_name').optional().trim().isLength({ max: 100 }),
  body('age').optional().isInt({ min: 0, max: 150 }),
  body('gender').optional().trim().isIn(['Male', 'Female', 'Other', 'Prefer not to say']),
  body('origin_region').optional().trim().isLength({ max: 100 }),
  body('health_status').optional().trim().isIn(['Good', 'Fair', 'Poor', 'Critical']),
  body('camp_id').optional().isInt()
];

router.get('/', authenticate, refugeeController.getAll);
router.get('/stats', authenticate, refugeeController.getStats);
router.get('/:id', authenticate, param('id').isInt(), validate([param('id')]), refugeeController.getById);
router.post('/', authenticate, authorize('Admin', 'NGO Staff', 'Volunteer'), validate(refugeeValidation), refugeeController.create);
router.put('/:id', authenticate, authorize('Admin', 'NGO Staff', 'Volunteer'), param('id').isInt(), validate([...updateValidation, param('id')]), refugeeController.update);
router.delete('/:id', authenticate, authorize('Admin', 'NGO Staff'), param('id').isInt(), validate([param('id')]), refugeeController.delete);

module.exports = router;
