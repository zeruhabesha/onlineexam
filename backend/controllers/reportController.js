const ExamResult = require('../models/ExamResult');
const Exam = require('../models/Exam');
const Student = require('../models/Student');

// Function to get top 10 scores classified by year
exports.getTopScoresByYear = async () => {
  try {
    const topScores = await ExamResult.aggregate([
      {
        $group: {
          _id: { $year: '$takenAt' },
          topScores: { $push: { score: '$score', studentId: '$studentId', examId: '$examId' } }
        }
      },
      { $unwind: '$topScores' },
      { $sort: { 'topScores.score': -1 } },
      {
        $group: {
          _id: '$_id',
          topScores: { $push: '$topScores' }
        }
      },
      {
        $project: {
          topScores: { $slice: ['$topScores', 10] }
        }
      }
    ]);

    // Populate student and exam details
    await Student.populate(topScores, {
      path: 'topScores.studentId',
      select: 'username'
    });
    await Exam.populate(topScores, {
      path: 'topScores.examId',
      select: 'title'
    });

    return topScores;
  } catch (error) {
    console.error('Error in getTopScoresByYear:', error);
    throw error; // Propagate the error to handle in calling function or route
  }
};

// Function to calculate exam pass rates
exports.getExamPassRates = async () => {
  try {
    const exams = await Exam.find();
    const passRates = await Promise.all(
      exams.map(async (exam) => {
        const results = await ExamResult.find({ examId: exam._id });
        const total = results.length;
        const passed = results.filter(result => result.score >= 50).length; // Assuming 50 is the pass mark
        const passRate = (total > 0) ? (passed / total) * 100 : 0;
        return {
          examId: exam._id,
          examTitle: exam.title,
          passRate
        };
      })
    );

    return passRates;
  } catch (error) {
    console.error('Error in getExamPassRates:', error);
    throw error; // Propagate the error to handle in calling function or route
  }
};

// Function to generate the complete report
exports.generateReport = async (req, res) => {
  try {
    const topScoresByYear = await exports.getTopScoresByYear();
    const examPassRates = await exports.getExamPassRates();

    res.status(200).json({ topScoresByYear, examPassRates });
  } catch (error) {
    console.error('Error generating report:', error.message);
    res.status(500).json({ message: 'Error generating report', error: error.message });
  }
};
