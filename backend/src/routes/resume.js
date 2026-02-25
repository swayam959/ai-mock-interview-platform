const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const { upload, getResume, getAllResumes, getSuggestions, deleteResume } = require('../controllers/resumeController');
const auth = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || 'uploads';
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `resume-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['.pdf', '.doc', '.docx', '.txt'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, DOCX, and TXT files are allowed'), false);
  }
};

const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 },
});

router.get('/', auth, getAllResumes);
router.post('/upload', auth, uploadMiddleware.single('resume'), upload);
router.get('/:id', auth, getResume);
router.get('/:id/suggestions', auth, getSuggestions);
router.delete('/:id', auth, deleteResume);

module.exports = router;
