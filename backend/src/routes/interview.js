const express = require('express');
const router = express.Router();
const {
  create, getQuestion, submitAnswer, complete, getInterview, getAll, getReport,
} = require('../controllers/interviewController');
const { generate, get } = require('../controllers/reportController');
const auth = require('../middleware/auth');

router.get('/', auth, getAll);
router.post('/create', auth, create);
router.get('/:id', auth, getInterview);
router.get('/:id/question/:index', auth, getQuestion);
router.post('/:id/answer/:index', auth, submitAnswer);
router.post('/:id/complete', auth, complete);
router.get('/:id/report', auth, getReport);
router.post('/:id/report/generate', auth, generate);

module.exports = router;
