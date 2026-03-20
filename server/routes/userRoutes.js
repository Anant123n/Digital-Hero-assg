const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authMiddleware } = require('../middleware/authMiddleware');
const { getProfile, updateCharity, uploadWinnerProof } = require('../controllers/userController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

router.get('/profile', authMiddleware, getProfile);
router.put('/charity', authMiddleware, updateCharity);
router.post('/upload-proof', authMiddleware, upload.single('proof'), uploadWinnerProof);

module.exports = router;
