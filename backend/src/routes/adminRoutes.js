const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);
router.use(requireRole('ADMIN'));

router.get('/dashboard', adminController.getAdminDashboardStats);
router.get('/salons', adminController.getAllSalonsForAdmin);
router.patch('/salons/:id/status', adminController.updateSalonStatus);
router.get('/users', adminController.getAllUsers);

module.exports = router;
