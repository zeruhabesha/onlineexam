const ExamResult = require('../models/ExamResult');
const Exam = require('../models/Exam');
const Student = require('../models/Student');  



exports.createExamResult = async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const examId = req.params.examId;
    const { answers } = req.body;

    // Check if the student and exam exist
    const [student, exam] = await Promise.all([
      Student.findById(studentId),
      Exam.findById(examId).populate('questions') // Ensure questions are populated
    ]);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    console.log('Exam questions:', exam.questions);

    // Calculate the score
    let correctAnswersCount = 0;
    const validatedAnswers = answers.map(answer => {
      // Find the question in the exam's populated questions array
      const question = exam.questions.find(q => q._id.toString() === answer.questionId.toString());
      if (question) {
        if (question.correctAnswer === answer.selectedAnswer) {
          correctAnswersCount++;
        }
        return {
          questionId: answer.questionId,
          selectedAnswer: answer.selectedAnswer,
          correctAnswer: question.correctAnswer
        };
      } else {
        console.warn(`Question with ID ${answer.questionId} not found in the exam.`);
        return {
          questionId: answer.questionId,
          selectedAnswer: answer.selectedAnswer,
          correctAnswer: ''
        };
      }
    });

    // Check if all answers have a correctAnswer
    const incompleteAnswers = validatedAnswers.filter(answer => answer.correctAnswer === '');
    if (incompleteAnswers.length > 0) {
      return res.status(400).json({ 
        message: 'Some answers have missing correctAnswer fields', 
        incompleteAnswers 
      });
    }

    // Calculate score percentage
    const totalQuestions = exam.questions.length;
    const scorePercentage = (correctAnswersCount / totalQuestions) * 100;

    // Set the status based on the score percentage or any other condition
    const status = scorePercentage >= 50 ? 'active' : 'inactive';

    // Save the exam result
    const examResult = new ExamResult({
      studentId,
      examId,
      score: correctAnswersCount,
      answers: validatedAnswers,
      takenAt: new Date(),
      status // Add the status field
    });
    await examResult.save();

    res.status(201).json(examResult);
  } catch (error) {
    console.error('Error creating exam result:', error);
    res.status(500).json({ message: 'Error creating exam result', error: error.message });
  }
};



exports.getExamResultByStudIdAndExamId = async (req, res) => {
  const { studentId, examId } = req.params;

  try {
    const examResult = await ExamResult.findOne({ studentId, examId });

    if (!examResult) {
      return res.status(404).json({ message: 'Exam result not found' });
    }

    res.status(200).json(examResult);
  } catch (error) {
    console.error('Error fetching exam result:', error);
    res.status(500).json({ message: 'Failed to fetch exam result' });
  }
};


// exports.getExamResults = async (req, res) => {
//   try {
//     const examResults = await ExamResult.find().populate('studentId', 'username').populate('examId', 'title');
//     res.status(200).json(examResults);
//   } catch (error) {
//     console.error('Error fetching exam results:', error.message);
//     res.status(500).json({ message: 'Error fetching exam results', error: error.message });
//   }
// };

// exports.getExamResultById = async (req, res) => {
//   try {
//     const examResult = await ExamResult.findById(req.params.id).populate('studentId', 'username').populate('examId', 'title');
//     if (!examResult) {
//       return res.status(404).json({ message: 'Exam result not found' });
//     }
//     res.status(200).json(examResult);
//   } catch (error) {
//     console.error('Error fetching exam result by ID:', error.message);
//     res.status(500).json({ message: 'Error fetching exam result', error: error.message });
//   }
// };





// In your controllers file
exports.getExamResults = async (req, res) => {
  try {
    const examResults = await ExamResult.find().populate('studentId', 'username').populate('examId', 'title');
    res.status(200).json(examResults);
  } catch (error) {
    console.error('Error fetching exam results:', error.message);
    res.status(500).json({ message: 'Error fetching exam results', error: error.message });
  }
};

exports.getExamResultById = async (req, res) => {
  try {
    const examResult = await ExamResult.findById(req.params.id).populate('studentId', 'username').populate('examId', 'title');
    if (!examResult) {
      return res.status(404).json({ message: 'Exam result not found' });
    }
    res.status(200).json(examResult);
  } catch (error) {
    console.error('Error fetching exam result by ID:', error.message);
    res.status(500).json({ message: 'Error fetching exam result', error: error.message });
  }
};


exports.getExamResultsByStudentId = async (req, res) => {
  const studentId = req.params.studentId;

  try {
    const examResults = await ExamResult.find({ studentId: studentId });
    res.status(200).json(examResults);
  } catch (error) {
    console.error('Error fetching exam results:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};


exports.getExamResultsByStudentAndExam = async (req, res) => {
  const { studentId, examId } = req.params;

  try {
    const examResult = await ExamResult.findOne({ studentId, examId });

    if (!examResult) {
      return res.status(404).json({ message: 'No exam result found for the given student and exam' });
    }

    res.status(200).json(examResult);
  } catch (error) {
    console.error('Error fetching exam result by student and exam:', error.message);
    res.status(500).json({ message: 'Error fetching exam result', error: error.message });
  }
};

exports.updateExamResult = async (req, res) => {
  try {
    const { studentId, examId, answers } = req.body;

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    let correctAnswersCount = 0;
    const answerList = exam.questions.map((question, index) => {
      const correctAnswer = question.correctAnswer;
      const selectedAnswer = answers[index]?.selectedAnswer || "";
      if (correctAnswer === selectedAnswer) {
        correctAnswersCount++;
      }
      return {
        questionId: question._id,
        selectedAnswer,
        correctAnswer
      };
    });

    // Calculate score percentage
    const totalQuestions = exam.questions.length;
    const scorePercentage = (correctAnswersCount / totalQuestions) * 100;

    // Set the status based on the score percentage or any other condition
    const status = scorePercentage >= 50 ? 'active' : 'inactive';

    const updatedExamResult = await ExamResult.findByIdAndUpdate(
      req.params.id,
      { studentId, examId, score: scorePercentage, answers: answerList, status }, // Include status
      { new: true }
    ).populate('studentId', 'username').populate('examId', 'title');

    if (!updatedExamResult) {
      return res.status(404).json({ message: 'Exam result not found' });
    }

    res.status(200).json(updatedExamResult);
  } catch (error) {
    console.error('Error updating exam result:', error.message);
    res.status(500).json({ message: 'Error updating exam result', error: error.message });
  }
};

exports.updateExamResultStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedResult = await ExamResult.findByIdAndUpdate(id, { status }, { new: true });

    if (!updatedResult) {
      return res.status(404).json({ message: 'Exam result not found' });
    }

    res.status(200).json(updatedResult);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.deleteExamResult = async (req, res) => {
  try {
    const deletedExamResult = await ExamResult.findByIdAndDelete(req.params.id);
    if (!deletedExamResult) {
      return res.status(404).json({ message: 'Exam result not found' });
    }
    res.status(200).json({ message: 'Exam result deleted' });
  } catch (error) {
    console.error('Error deleting exam result:', error.message);
    res.status(500).json({ message: 'Error deleting exam result', error: error.message });
  }
};

exports.countExams = async (req, res) => {
  try {
    const count = await ExamResult.countDocuments();
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Error counting exams', error });
  }
};


exports.getTopExamResults = async (req, res) => {
  try {
    const examResults = await ExamResult.find()
      .sort({ score: -1 })
      .limit(10)
      .populate('studentId', 'username')
      .populate('examId', 'title');

    res.status(200).json(examResults);
  } catch (error) {
    console.error('Error fetching top exam results:', error.message);
    res.status(500).json({ message: 'Error fetching top exam results', error: error.message });
  }
};