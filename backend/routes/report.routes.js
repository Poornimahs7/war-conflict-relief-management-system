// Report Routes
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { authenticate } = require('../middleware/auth');

router.get('/summary', authenticate, reportController.getSummary);
router.get('/conflicts', authenticate, reportController.getConflictReport);
router.get('/camps', authenticate, reportController.getCampReport);
router.get('/aid', authenticate, reportController.getAidReport);
router.get('/volunteers', authenticate, reportController.getVolunteerReport);

module.exports = router;
