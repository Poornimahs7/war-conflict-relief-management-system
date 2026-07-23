// Dashboard Routes
const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth');

router.get('/stats', authenticate, dashboardController.getDashboardStats);
router.get('/alerts', authenticate, dashboardController.getAlerts);
router.get('/recent-activity', authenticate, dashboardController.getRecentActivity);
router.get('/charts', authenticate, dashboardController.getChartData);

module.exports = router;
