import React, { useState, useEffect } from 'react';

const ViewExam = ({
  exam,
  handleCloseModal,
  handleSubmitExam,
  handleRadioChange,
  timer,
  formatTime,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);

  useEffect(() => {
    if (exam) {
      // Initialize answers state based on the number of questions
      setAnswers(exam.questions.map((question) => ({
        selectedOption: null,
        ...question,
      })));
    }
  }, [exam]);

  if (!exam) {
    return <div className="text-center p-4">Loading exam...</div>;
  }

  const handleOptionChange = (questionIndex, optionIndex) => {
    if (timer === 0) return;

    // Update the answers state with the selected option
    const updatedAnswers = answers.map((answer, index) =>
      index === questionIndex
        ? { ...answer, selectedOption: optionIndex }
        : answer
    );

    setAnswers(updatedAnswers);
    handleRadioChange(questionIndex, optionIndex); // Assuming this updates the parent component
  };

  const handleNextQuestion = () => {
    setCurrentQuestionIndex((prevIndex) =>
      Math.min(prevIndex + 1, exam.questions.length - 1)
    );
  };

  const handlePrevQuestion = () => {
    setCurrentQuestionIndex((prevIndex) => Math.max(prevIndex - 1, 0));
  };

  const isNextDisabled = currentQuestionIndex === exam.questions.length - 1;
  const isPrevDisabled = currentQuestionIndex === 0;

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-4 flex justify-between items-center">
        <h3 className="text-2xl font-bold">Exam: {exam.title}</h3>
        <div className="text-gray-700">
          Time Remaining: <span className="font-semibold">{formatTime(timer)}</span>
        </div>
      </div>

      <form>
        <div key={currentQuestionIndex} className="mb-4">
          <h4 className="text-xl font-semibold mb-2">
            Question {currentQuestionIndex + 1}
          </h4>
          <p className="text-gray-700">{exam.questions[currentQuestionIndex].questionText}</p>
          <div className="mt-4">
            {exam.questions[currentQuestionIndex].options.map((option, optionIndex) => (
              <div key={optionIndex} className="flex items-center mb-2">
                <input
                  type="radio"
                  id={`option-${currentQuestionIndex}-${optionIndex}`}
                  name={`option-${currentQuestionIndex}`}
                  value={option.value}
                  checked={answers[currentQuestionIndex]?.selectedOption === optionIndex}
                  onChange={() => handleOptionChange(currentQuestionIndex, optionIndex)}
                  disabled={timer === 0}
                  className="form-radio h-4 w-4 text-indigo-600 transition duration-150 ease-in-out"
                />
                <label
                  htmlFor={`option-${currentQuestionIndex}-${optionIndex}`}
                  className="ml-2 text-gray-700"
                >
                  {option}
                </label>
              </div>
            ))}
          </div>
        </div>
      </form>

      <div className="mt-4 flex justify-between">
        <button
          onClick={handlePrevQuestion}
          disabled={isPrevDisabled}
          className={`px-4 py-2 rounded-md focus:outline-none ${isPrevDisabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-700 text-white'}`}
        >
          Previous
        </button>

        <button
          onClick={handleNextQuestion}
          disabled={isNextDisabled}
          className={`px-4 py-2 rounded-md focus:outline-none ${isNextDisabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-700 text-white'}`}
        >
          Next
        </button>
      </div>

      <div className="mt-6 flex justify-between">
        <button
          onClick={handleCloseModal}
          className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        >
          Close
        </button>
        <button
          onClick={handleSubmitExam}
          className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        >
          Submit Exam
        </button>
      </div>
    </div>
  );
};

export default ViewExam;
