// Volunteer Routes
const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const volunteerController = require('../controllers/volunteer.controller');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

const volunteerValidation = [
  body('full_name').trim().notEmpty().withMessage('Full name is required').isLength({ max: 100 }),
  body('skills').trim().notEmpty().withMessage('Skills are required').isLength({ max: 255 }),
  body('availability_status').trim().notEmpty().withMessage('Availability status is required').isIn(['Available', 'Busy', 'On Leave', 'Unavailable']).withMessage('Invalid availability status'),
  body('assigned_camp').optional().isInt().withMessage('Assigned camp must be an integer')
];

const updateValidation = [
  body('full_name').optional().trim().isLength({ max: 100 }),
  body('skills').optional().trim().isLength({ max: 255 }),
  body('availability_status').optional().trim().isIn(['Available', 'Busy', 'On Leave', 'Unavailable']),
  body('assigned_camp').optional().isInt()
];

router.get('/', authenticate, volunteerController.getAll);
router.get('/stats', authenticate, volunteerController.getStats);
router.get('/:id', authenticate, param('id').isInt(), validate([param('id')]), volunteerController.getById);
router.post('/', authenticate, authorize('Admin', 'NGO Staff'), validate(volunteerValidation), volunteerController.create);
router.put('/:id', authenticate, authorize('Admin', 'NGO Staff', 'Volunteer'), param('id').isInt(), validate([...updateValidation, param('id')]), volunteerController.update);
router.delete('/:id', authenticate, authorize('Admin'), param('id').isInt(), validate([param('id')]), volunteerController.delete);

module.exports = router;
