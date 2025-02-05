const Exam = require('../models/Exam');

// Create a new exam
exports.createExam = async (req, res) => {
  try {
    const { title, description, stream, questions, timer, passcode } = req.body; // Include stream
    const newExam = new Exam({ title, description, stream, questions, timer, passcode });
    const savedExam = await newExam.save();
    res.status(201).json(savedExam);
  } catch (error) {
    console.error('Error creating exam:', error.message);
    res.status(500).json({ message: 'Error creating exam', error: error.message });
  }
};


// Get all exams
exports.getExams = async (req, res) => {
  try {
    const exams = await Exam.find();
    res.status(200).json(exams);
  } catch (error) {
    console.error('Error fetching exams:', error.message);
    res.status(500).json({ message: 'Error fetching exams', error: error.message });
  }
};

// Get a single exam by ID
exports.getExamById = async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    res.status(200).json(exam);
  } catch (error) {
    console.error('Error fetching exam by ID:', error.message);
    res.status(500).json({ message: 'Error fetching exam', error: error.message });
  }
};

/// Example backend code to update exam status
exports.updateExam = async (req, res) => {
  try {
    const { title, description, stream, questions, status, timer, passcode } = req.body; // Include stream
    const updatedExam = await Exam.findByIdAndUpdate(
      req.params.id,
      { title, description, stream, questions, status, timer, passcode },
      { new: true } // Return updated document
    );
    if (!updatedExam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    res.status(200).json(updatedExam);
  } catch (error) {
    console.error('Error updating exam:', error.message);
    res.status(500).json({ message: 'Error updating exam', error: error.message });
  }
};

exports.getExamByPasscode = async (req, res) => {
  try {
    const { passcode } = req.params;
    const exam = await Exam.findOne({ passcode });
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found or invalid passcode' });
    }
    res.status(200).json(exam);
  } catch (error) {
    console.error('Error fetching exam by passcode:', error.message);
    res.status(500).json({ message: 'Error fetching exam by passcode', error: error.message });
  }
};

// Inside the verifyPasscode function in your examController.js file
exports.verifyPasscode = async (req, res) => {
    try {
      const { passcode } = req.body; 
      const { examId } = req.params;
  
      const exam = await Exam.findById(examId);
      if (!exam || exam.passcode !== passcode) { 
        return res.status(404).json({ valid: false });
      }
  
      // Convert options to objects with selected property
      exam.questions = exam.questions.map(question => ({
        ...question.toObject(), // Convert to plain object
        options: question.options.map(option => ({ value: option, selected: false }))
      }));
      res.status(200).json({ valid: true, exam }); // Send exam data if valid
    } catch (error) {
      console.error('Error verifying passcode:', error.message);
      res.status(500).json({ message: 'Error verifying passcode', error: error.message });
    }
  };
  
// Delete an exam by ID
exports.deleteExam = async (req, res) => {
  try {
    const deletedExam = await Exam.findByIdAndDelete(req.params.id);
    if (!deletedExam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    res.status(200).json({ message: 'Exam deleted' });
  } catch (error) {
    console.error('Error deleting exam:', error.message);
    res.status(500).json({ message: 'Error deleting exam', error: error.message });
  }
};


// Get upcoming exams
exports.getUpcomingExams = async (req, res) => {
  try {
    // Define the current date to filter exams that are scheduled for the future
    const currentDate = new Date();
    
    // Find exams where the date is greater than the current date
    const upcomingExams = await Exam.find({ date: { $gt: currentDate } });
    
    res.status(200).json(upcomingExams);
  } catch (error) {
    console.error('Error fetching upcoming exams:', error.message);
    res.status(500).json({ message: 'Error fetching upcoming exams', error: error.message });
  }
};
