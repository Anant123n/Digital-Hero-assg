const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { adminMiddleware } = require('../middleware/authMiddleware');
const { getAllCharities, createCharity, updateCharity, deleteCharity } = require('../controllers/charityController');

router.get('/', getAllCharities);
router.post('/', adminMiddleware, createCharity);
router.put('/:id', adminMiddleware, updateCharity);
router.delete('/:id', adminMiddleware, deleteCharity);

module.exports = router;
