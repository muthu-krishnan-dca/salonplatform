const express = require('express');
const router = express.Router();
const ownerController = require('../controllers/ownerController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.use(authenticateToken);
router.use(requireRole('SALON_OWNER', 'ADMIN'));

// Salon Profile
router.get('/salon', ownerController.getMySalonProfile);
router.put('/salon', ownerController.updateSalonProfile);

// Services CRUD
router.post('/services', ownerController.addService);
router.put('/services/:id', ownerController.updateService);
router.delete('/services/:id', ownerController.deleteService);

// Stylists CRUD
router.post('/stylists', ownerController.addStylist);
router.put('/stylists/:id', ownerController.updateStylist);
router.delete('/stylists/:id', ownerController.deleteStylist);

module.exports = router;
