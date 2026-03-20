const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { adminMiddleware } = require('../middleware/authMiddleware');
const { runDraw, getDrawResults, getMyWinnings } = require('../controllers/drawController');

router.post('/run', adminMiddleware, runDraw);
router.get('/results', getDrawResults);
router.get('/my-winnings', authMiddleware, getMyWinnings);

module.exports = router;
