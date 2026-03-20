const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { submitScore, getMyScores } = require('../controllers/scoreController');

router.post('/submit', authMiddleware, submitScore);
router.get('/my-scores', authMiddleware, getMyScores);

module.exports = router;
