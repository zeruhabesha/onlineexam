import React, { useState } from 'react';

const AddExam = ({
  formData,
  handleInputChange,
  handleQuestionChange,
  handleOptionChange,
  addQuestion,
  removeQuestion, // Make sure you're receiving this prop
  saveExam,
  closeModal,
  isModalOpen,
  modalType,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const handleNextStep = () => {
    setCurrentStep((prevStep) => prevStep + 1);
  };

  const handlePrevStep = () => {
    setCurrentStep((prevStep) => prevStep - 1);
  };

  const handleNextQuestion = () => {
    setCurrentQuestionIndex((prevIndex) => Math.min(prevIndex + 1, formData.questions.length - 1));
  };

  const handlePrevQuestion = () => {
    setCurrentQuestionIndex((prevIndex) => Math.max(prevIndex - 1, 0));
  };

  const handleRemoveQuestion = (index) => {
    // Remove the question
    removeQuestion(index);

    // Adjust the currentQuestionIndex if needed
    if (formData.questions.length > 0) {
      setCurrentQuestionIndex((prevIndex) => Math.min(prevIndex, formData.questions.length - 1));
    } else {
      setCurrentQuestionIndex(0); // Reset index if no questions are left
    }
  };

  return (
    <div>
      <form onSubmit={saveExam}>
        {currentStep === 1 && (
          <>
            <div className="mb-4">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              ></textarea>
            </div>
            <div className="mb-4">
              <label htmlFor="duration" className="block text-sm font-medium text-gray-700">
                Duration (in minutes)
              </label>
              <input
                type="number"
                id="duration"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                min="1"
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="timer" className="block text-sm font-medium text-gray-700">
                Timer (in minutes)
              </label>
              <input
                type="number"
                id="timer"
                name="timer"
                value={formData.timer}
                onChange={handleInputChange}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                min="1"
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="passcode" className="block text-sm font-medium text-gray-700">
                Passcode
              </label>
              <input
                type="text"
                id="passcode"
                name="passcode"
                value={formData.passcode}
                onChange={handleInputChange}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">Stream</label>
              <div className="flex items-center mt-2">
                <input
                  type="radio"
                  id="natural"
                  name="stream"
                  value="natural"
                  checked={formData.stream === 'natural'}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                <label htmlFor="natural" className="mr-4">
                  Natural
                </label>
                <input
                  type="radio"
                  id="social"
                  name="stream"
                  value="social"
                  checked={formData.stream === 'social'}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                <label htmlFor="social">Social</label>
              </div>
            </div>
          </>
        )}

{currentStep === 2 && (
          <div className="mb-4">
            <h2 className="text-lg font-medium text-gray-900">Questions</h2>
            {formData.questions.length > 0 && (
              <div className="mt-4 border-b border-gray-200 pb-4 mb-4">
            {formData.questions[currentQuestionIndex] && (
                  <>
                    <div className="mb-4">
                      <label
                        htmlFor={`question-${currentQuestionIndex}`}
                        className="block text-sm font-medium text-gray-700"
                      >
                        Question {currentQuestionIndex + 1}
                      </label>
                      <textarea
                        id={`question-${currentQuestionIndex}`}
                        value={formData.questions[currentQuestionIndex].questionText}
                        onChange={(e) =>
                          handleQuestionChange(currentQuestionIndex, 'questionText', e.target.value)
                        }
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        required
                      ></textarea>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700">Options</label>
                      {formData.questions[currentQuestionIndex].options.map((option, optionIndex) => (
                        <div key={optionIndex} className="flex items-center mb-2">
                          <input
                            type="text"
                            value={option}
                            onChange={(e) =>
                              handleOptionChange(currentQuestionIndex, optionIndex, e.target.value)
                            }
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          />
                        </div>
                      ))}
                    </div>
                    <div className="mb-4">
                      <label
                        htmlFor={`correctAnswer-${currentQuestionIndex}`}
                        className="block text-sm font-medium text-gray-700"
                      >
                        Correct Answer
                      </label>
                      <input
                        type="text"
                        id={`correctAnswer-${currentQuestionIndex}`}
                        value={formData.questions[currentQuestionIndex].correctAnswer}
                        onChange={(e) =>
                          handleQuestionChange(currentQuestionIndex, 'correctAnswer', e.target.value)
                        }
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        required
                      />
                    </div>
                    <button
                  type="button"
                  onClick={() => removeQuestion(currentQuestionIndex)} // Correctly call removeQuestion from props
                  className="text-red-600 hover:text-red-900"
                >
                  Remove Question
                </button>
                  </>
                )}
              </div>
            )}
           <button
    type="button"
    onClick={addQuestion} // Call addQuestion here
    className="mt-4 px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
  >
    Add Question
</button>
            {formData.questions.length > 1 && (
              <div className="mt-4 flex justify-between">
                <button
                  type="button"
                  onClick={handlePrevQuestion}
                  className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Prev Question
                </button>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Next Question
                </button>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex justify-between">
          {currentStep > 1 && (
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              Prev
            </button>
          )}
          {currentStep < 2 && (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Next
            </button>
          )}
          {currentStep === 2 && (
            <button
              type="submit"
              className="px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {modalType === 'edit' ? 'Save Changes' : 'Add Exam'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default AddExam;
