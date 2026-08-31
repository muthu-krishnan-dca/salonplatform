const express = require('express');
const router = express.Router();
const salonController = require('../controllers/salonController');

router.get('/', salonController.getAllSalons);
router.get('/meta', salonController.getCitiesAndCategories);
router.get('/:idOrSlug', salonController.getSalonDetails);

module.exports = router;
