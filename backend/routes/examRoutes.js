const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/authMiddleware');
const JWT_SECRET = process.env.JWT_SECRET;

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded.user; // Attach decoded user object to request
    next(); // Move to next middleware or route handler
  } catch (error) {
    console.error(error);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// Create a new exam
router.post('/', verifyToken, examController.createExam);

// Get all exams
router.get('/', verifyToken, examController.getExams);

// Get a single exam by ID
router.get('/:id', verifyToken, examController.getExamById);

// Update an exam by ID
router.put('/:id', verifyToken, examController.updateExam);

// Delete an exam by ID
router.delete('/:id', verifyToken, examController.deleteExam);

// Get an exam by passcode
router.get('/passcode/:passcode', verifyToken, examController.getExamByPasscode);
router.post('/verify-passcode/:examId', verifyToken, examController.verifyPasscode);
// Get upcoming exams
router.get('/upcoming', verifyToken, examController.getUpcomingExams);

module.exports = router;
