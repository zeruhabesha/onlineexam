import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Modal } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import Navadmin from './Navadmin';
import Sidebar from './Sidebar';
import Footeradmin from './Footeradmin';
import Pagination from './Pagination1'; // Corrected import
import 'bootstrap/dist/css/bootstrap.min.css';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { jwtDecode } from 'jwt-decode'; // Change to named import
import ViewExam from './exam/ViewExam';
import AddExam from './exam/AddExam';

const themes = [
  { background: 'bg-[#1A1A2E]', textColor: 'text-white', primaryColor: '#0F3460', hoverBg: 'hover:bg-[#0F3460]', beforeBg: 'before:bg-[#0F3460]', afterBg: 'after:bg-[#0F3460]' },
  { background: 'bg-[#461220]', textColor: 'text-white', primaryColor: '#E94560', hoverBg: 'hover:bg-[#E94560]', beforeBg: 'before:bg-[#E94560]', afterBg: 'after:bg-[#E94560]' },
  { background: 'bg-[#192A51]', textColor: 'text-white', primaryColor: '#967AA1', hoverBg: 'hover:bg-[#967AA1]', beforeBg: 'before:bg-[#967AA1]', afterBg: 'after:bg-[#967AA1]' },
  { background: 'bg-[#F7B267]', textColor: 'text-black', primaryColor: '#F4845F', hoverBg: 'hover:bg-[#F4845F]', beforeBg: 'before:bg-[#F4845F]', afterBg: 'after:bg-[#F4845F]' },
  { background: 'bg-[#F25F5C]', textColor: 'text-black', primaryColor: '#642B36', hoverBg: 'hover:bg-[#642B36]', beforeBg: 'before:bg-[#642B36]', afterBg: 'after:bg-[#642B36]' },
  { background: 'bg-[#231F20]', textColor: 'text-white', primaryColor: '#BB4430', hoverBg: 'hover:bg-[#BB4430]', beforeBg: 'before:bg-[#BB4430]', afterBg: 'after:bg-[#BB4430]' },
  { background: 'bg-[#FFFFFF]', textColor: 'text-black', primaryColor: '#D3D3D3', hoverBg: 'hover:bg-[#D3D3D3]', beforeBg: 'before:bg-[#D3D3D3]', afterBg: 'after:bg-[#D3D3D3]' },
  { background: 'bg-[#ADD8E6]', textColor: 'text-black', primaryColor: '#87CEEB', hoverBg: 'hover:bg-[#87CEEB]', beforeBg: 'before:bg-[#87CEEB]', afterBg: 'after:bg-[#87CEEB]' },
];

const ExamList = () => {
  const [modalType, setModalType] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpen1, setIsModalOpen1] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: 1,
    timer: 1,
    passcode: '',
    questions: [{ questionText: '', options: ['', '', '', ''], correctAnswer: '' }],
  });
  const [currentExam, setCurrentExam] = useState(null);
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [theme, setTheme] = useState(themes[0]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [examToDelete, setExamToDelete] = useState(null);
  const storedExams = useSelector((state) => state.exam?.exams || []);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [examsPerPage] = useState(10);
  const [filteredExams, setFilteredExams] = useState([]);
  
  const [timer, setTimer] = useState(null);
  const examDuration1 = currentExam ? currentExam.duration : null;
  const timerRef = useRef(null);

  const [examDuration, setExamDuration] = useState(null);
  

  const getExams = async () => {
    try {
      const token = localStorage.getItem('token');
      const studentId = localStorage.getItem('id');
      const studentStream = localStorage.getItem('stream');
      const role = localStorage.getItem('role'); // Assuming the role is stored in localStorage
  
      if (!token) {
        setError('Token not found in localStorage');
        setIsLoading(false);
        toast.error('Unauthorized: Missing token');
        return;
      }
  
      // Fetch all exams
      const examsResponse = await axios.get('http://localhost:7000/api/exams', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const allExams = examsResponse.data;
  
      if (role === 'admin') {
        setExams(allExams);
        setFilteredExams(allExams);
        setError(null);
        setIsLoading(false);
        return;
      }
  
      // Check if the student has taken each exam
      const studentExamResults = await Promise.all(
        allExams.map(async (exam) => {
          try {
            const examResultResponse = await axios.get(
              `http://localhost:7000/api/examResults/student/${studentId}/exam/${exam._id}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            return examResultResponse.data; // Exam result if found
          } catch (error) {
            if (error.response && error.response.status === 404) {
              return null; // No exam result found
            } else {
              throw error;
            }
          }
        })
      );
  
      // Filter to show only exams NOT taken by the student and matching the student's stream
      const examsNotTaken = allExams.filter((exam, index) => {
        return !studentExamResults[index] && exam.stream === studentStream;
      });
  
      setExams(examsNotTaken);
      setFilteredExams(examsNotTaken);
      setError(null);
    } catch (error) {
      setError(error.response?.data?.message || error.message);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsLoading(false);
    }
  };
  

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await axios.get("http://localhost:7000/api/exams/", config);

        setExams(response.data);
        setFilteredExams(response.data);
      } catch (error) {
        if (error.response && error.response.status === 401) {
          setError("Unauthorized: Please log in again.");
        } else {
          setError(error.message);
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchExams();
  }, []);

  useEffect(() => {
    if (isModalOpen1 && currentExam) {
      const fetchExamTimer = async () => {
        try {
          const token = localStorage.getItem('token');
          const config = { headers: { Authorization: `Bearer ${token}` } };
          const response = await axios.get(`http://localhost:7000/api/exams/${currentExam._id}`, config);
          const fetchedTimer = response.data.timer * 60;
          setTimer(fetchedTimer); // Set the fetched timer
  
          timerRef.current = setInterval(() => {
            setTimer((prevTimer) => (prevTimer > 0 ? prevTimer - 1 : 0));
          }, 1000); 
        } catch (error) { 
          // Moved catch block inside the async function
          console.error('Error fetching exam timer:', error);
          toast.error('Failed to fetch the exam timer');
        }
      };
      
      fetchExamTimer(); // Call the async function within the effect
    }
  
    return () => {
      clearInterval(timerRef.current);
    };
  }, [isModalOpen1, currentExam]);
  


  
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (timer === 0 && isModalOpen1) {
      clearInterval(timerRef.current);
      handleSubmitExam();
      handleCloseModal();
    }
  }, [timer, isModalOpen1]);

  useEffect(() => {
    getExams();
  }, []);

  useEffect(() => {
    const storedThemeIndex = localStorage.getItem('themeIndex');
    if (storedThemeIndex && themes[storedThemeIndex]) {
      setTheme(themes[storedThemeIndex]);
    }
  }, []);

  const handleThemeChange = (index) => {
    if (themes[index]) {
      setTheme(themes[index]);
      localStorage.setItem('themeIndex', index);
    }
  };

  const handleOpenModal = (type, exam = null) => {
    // Set modalType before formData
    setModalType(type); 
    setFormData(
      exam 
        ? { ...exam, timer: exam.duration * 60 } // Convert duration to seconds for timer
        : { 
            title: '',
            description: '',
            duration: 1,
            timer: 60, // Start with 1 minute (60 seconds) in the timer for new exams
            passcode: '',
            stream: 'natural', 
            questions: [{ questionText: '', options: ['', '', '', ''], correctAnswer: '' }],
          }
    );
    setCurrentExam(exam);
    setIsModalOpen(true);
  };

  


  const handleOpenModal1 = async (exam) => {
    try {
      const token = localStorage.getItem('token');
      const passcode = prompt('Enter the exam passcode:');
      if (!passcode) {
        return;
      }

      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      // Verify passcode against the specific exam
      const verifyResponse = await axios.post(
        `http://localhost:7000/api/exams/verify-passcode/${exam._id}`, // Include exam ID
        { passcode },
        config
      );

      if (verifyResponse.data.valid) {
        setCurrentExam(exam);
        setFormData({
          title: exam.title,
          description: exam.description,
          timer: exam.duration * 60,
          questions: exam.questions.map((question) => ({
            ...question,
            options: question.options.map((option) => ({
              value: option,
              selected: false,
            })),
          })),
        });
        setIsModalOpen1(true);
        setExamDuration(exam.duration * 60);
      } else {
        toast.error('Invalid passcode.');
      }
    } catch (error) {
      console.error('Error opening view modal:', error);
      toast.error('Failed to open view modal');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentExam(null);
    setIsModalOpen1(false);
    clearInterval(timerRef.current);
    setFormData({
      title: '',
      description: '',
      questions: [{ questionText: '', options: ['', '', '', ''], correctAnswer: '' }],
    });
    setTimer(null);
    clearInterval(timerRef.current);
  };

  // In the Modal.Header
  {formData.timer > 0 && ( // Only display timer when it's a positive number
    <div className="ml-4 text-lg font-semibold">
      Time Remaining:{" "}
      <span className="text-red-500">{formatTime(formData.timer)}</span>
    </div>
  )}

  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
      ...(name === 'duration' && { timer: value * 60 }), // Convert minutes to seconds
    }));
  };

 
  const handleQuestionChange = (index, field, value) => {
    setFormData((prevData) => ({
      ...prevData,
      questions: prevData.questions.map((q, i) => (i === index ? { ...q, [field]: value } : q)),
    }));
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    const updatedQuestions = [...formData.questions];
    updatedQuestions[questionIndex].options[optionIndex] = value;
    setFormData({
      ...formData,
      questions: updatedQuestions
    });
  };
  

  const handleRemoveQuestion = (index) => {
    setFormData((prevData) => ({
      ...prevData,
      questions: prevData.questions.filter((_, i) => i !== index),
    }));
  };

  const handleAddQuestion = () => {
    setFormData((prevData) => ({
      ...prevData,
      questions: [
        ...prevData.questions,
        { 
          questionText: '', 
          options: ['', '', '', ''], 
          correctAnswer: '' 
        },
      ],
    }));
  };

  const handleSaveExam = async (e) => {
    e.preventDefault();  // Prevent default form submission
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Unauthorized: Missing token');
        return;
      }

      const config = { headers: { Authorization: `Bearer ${token}` } };
      const method = currentExam ? 'put' : 'post';
      const url = currentExam
        ? `http://localhost:7000/api/exams/${currentExam._id}`
        : 'http://localhost:7000/api/exams/';
      const data = { ...formData, timer: formData.duration * 60 }; // Send timer in seconds

      const response = await axios[method](url, data, config);
      toast.success(currentExam ? 'Exam updated successfully!' : 'Exam created successfully!');
      await getExams(); 
      handleCloseModal();
    } catch (error) {
      console.error('Error saving exam:', error.response ? error.response.data : error.message);
      toast.error('Failed to save the exam. Please check the details and try again.');
    }
  };
  


  const handleOpenDeleteModal = (exam) => {
    setExamToDelete(exam);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setExamToDelete(null);
    setIsDeleteModalOpen(false);
  };

  const handleDeleteExam = async () => {
    if (!examToDelete) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Unauthorized: Missing token');
        return;
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      await axios.delete(`http://localhost:7000/api/exams/${examToDelete._id}`, config);
      toast.success('Exam deleted successfully');
      await getExams();
      handleCloseDeleteModal();
    } catch (error) {
      console.error('Error deleting exam:', error);
      toast.error(error.response ? error.response.data.message : 'Failed to delete exam');
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
    const filtered = exams.filter((exam) =>
      exam.title.toLowerCase().includes(e.target.value.toLowerCase())
    );
    setFilteredExams(filtered);
  };

  const handleViewExam = (exam) => {
    setCurrentExam(exam);
    setModalType('view');
    setIsModalOpen(true);
  };

  const handleAddExam = () => {
    setModalType('add');
    setIsModalOpen(true);
  };

  const indexOfLastExam = currentPage * examsPerPage;
  const indexOfFirstExam = indexOfLastExam - examsPerPage;
  const currentExamsList = filteredExams.slice(indexOfFirstExam, indexOfLastExam);


  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleCheckboxChange = (questionIndex, optionIndex, isChecked) => {
    const newQuestions = formData.questions.map((question, qIndex) =>
      qIndex === questionIndex
        ? {
            ...question,
            options: question.options.map((option, oIndex) => ({
              ...option,
              selected: oIndex === optionIndex ? isChecked : false // Deselect all other options
            })),
          }
        : question
    );
    setFormData({ ...formData, questions: newQuestions });
  };
  
  
  



  const handleSubmitExam = async () => {
    try {
      const token = localStorage.getItem('token');
      const studentId = localStorage.getItem('id');
      const examId = currentExam._id;
  
      const answers = formData.questions.map((question) => {
        const selectedOption = question.options && Array.isArray(question.options)
          ? question.options.find(option => option.selected)
          : null;
  
        return {
          questionId: question._id,
          selectedAnswer: selectedOption ? selectedOption.value : null,
        };
      });
  
      const examResultData = {
        studentId,
        examId,
        answers,
      };
  
      console.log('Exam Result Data:', examResultData);
  
      const response = await axios.post(
        `http://localhost:7000/api/examResults/student/${studentId}/exam/${examId}`,
        examResultData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
  
      toast.success('Exam submitted successfully');
      handleCloseModal();
  
      // Reload the page after the modal is closed
      window.location.reload();
    } catch (error) {
      console.error('Error submitting exam:', error.response);
      if (error.response && error.response.data) {
        toast.error(`Error: ${error.response.data.error}`);
      } else {
        toast.error('An error occurred while submitting the exam.');
      }
    }
  };
  
  
  
  

  
  
  
  const [formDataState, setFormDataState] = useState(formData);

// Inside the handleRadioChange function
const handleRadioChange = (questionIndex, selectedOptionIndex) => {
  setFormData(prevFormData => ({
    ...prevFormData,
    questions: prevFormData.questions.map((question, qIndex) => {
      if (qIndex === questionIndex) {
        return {
          ...question,
          options: question.options.map((option, oIndex) => ({
            ...option,
            selected: oIndex === selectedOptionIndex,
          })),
        };
      }
      return question;
    }),
  }));
};


  const calculateScore = (answers) => {
    let score = 0;
  
    // Example logic: Loop through answers and calculate score based on correct answers
    answers.forEach((answer) => {
      // Implement your scoring logic based on correct answers
      // This is a simple example, replace it with your actual scoring logic
      if (answer.selectedOptions.length > 0) {
        score += 1; // Increment score for each correct answer selected
      }
    });
  
    return score;
  };
  
  const userRole = localStorage.getItem('role');
  const [navToggle, setNavToggle] = useState(false);
 
  const toggleNav = () => {
    setNavToggle(!navToggle);
  };


  return (

    <div className={`flex h-screen overflow-hidden ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}>
    <Sidebar />
    <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
      <Navadmin />
      <main>
        <div className="py-8 w-full h-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="sm:flex sm:items-center mb-8">
            <div className="sm:flex-auto">
              <h1 className="text-3xl font-semibold text-gray-900 font-sans">Exams</h1>
              <p className="mt-2 text-sm text-gray-700">
              </p>
            </div>
            <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
            {userRole === 'admin' && ( 
              <button
                type="button"
                onClick={() => handleOpenModal('add')}
                className="inline-flex items-center h-14 w-48 justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
              >
                Add Exam
              </button>
            )}
            </div>
          </div>
          <div className="sm:flex sm:items-center mb-4">
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearch}
              className="mt-1 block w-7/12 h-16 font-sans text-lg text-gray-800 py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 "
              placeholder="Search exams"
            />
          </div>
          {isLoading ? (
  <div className="flex justify-center items-center h-screen">
    <div className="text-xl font-semibold">Loading...</div>
  </div>
) : error ? (
  <div className="flex justify-center items-center h-screen">
    <div className="text-red-500 text-xl">{error}</div>
  </div>
) : (
  <div className="mt-8 flex flex-col">
    <div className="-my-2 -mx-4 sm:-mx-6 lg:-mx-8">
      <div className="inline-block w-11/12 py-2 align-middle ml-5 mt-5">
        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-md font-serif font-semibold text-gray-700 uppercase tracking-wider"
                >
                  Title
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-md font-serif font-semibold text-gray-700 uppercase tracking-wider"
                >
                  Description
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-md font-serif font-semibold text-gray-700 uppercase tracking-wider"
                >
                  Duration
                </th>
                <th
                  scope="col"
                  className=" py-3 pr-32 text-right text-md font-serif font-semibold text-gray-700 uppercase tracking-wider"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-300">
              {currentExamsList.map((exam) => (
                <tr key={exam._id} className="hover:bg-gray-100 transition duration-200 ease-in-out">
                  <td className="px-6 py-4 whitespace-nowrap text-lg text-gray-800 font-sans">{exam?.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-lg text-gray-800 font-sans">{exam?.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-lg text-gray-800 font-sans">{exam?.timer} minutes</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                  {userRole === 'admin' && (
                   <>
                    <button
                      onClick={() => handleOpenModal('edit', exam)}
                      className="bg-indigo-600 text-white font-bold py-2 px-4 rounded-full shadow-md hover:bg-indigo-700 hover:shadow-lg transition duration-200 ease-in-out"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleOpenDeleteModal(exam)}
                      className="bg-red-600 text-white font-bold py-2 px-4 rounded-full shadow-md hover:bg-red-700 hover:shadow-lg transition duration-200 ease-in-out"
                    >
                      Delete
                    </button>
                    </>
                  )} 
                  {userRole === 'student' && (
                    <>
                    <button
                      onClick={() => handleOpenModal1(exam)}
                      className="bg-green-600 text-white font-bold py-2 px-4 rounded-full shadow-md hover:bg-green-700 hover:shadow-lg transition duration-200 ease-in-out"
                    >
                      Take Exam
                    </button></>
                  )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        </div>
      </div>
    </div>
    <Pagination
      currentPage={currentPage}
      examsPerPage={examsPerPage}
      totalExams={filteredExams.length}
      paginate={paginate}
      className="mt-6"
    />
  </div>
)}

        </div>
      </main>
      <Footeradmin />
    </div>

      {/* Modal for creating/editing exams */}
      
      {/* <Modal show={isModalOpen1} onHide={() => setIsModalOpen1(false)}>
  <Modal.Header closeButton>
    <Modal.Title>Exam Detail</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {currentExam && (
      <>
        <div className="mb-4">
          <h2 className="text-lg font-medium text-gray-900">Title</h2>
          <p className="text-sm text-gray-700">{currentExam.title}</p>
        </div>
        <div className="mb-4">
          <h2 className="text-lg font-medium text-gray-900">Description</h2>
          <p className="text-sm text-gray-700">{currentExam.description}</p>
        </div>
        <div className="mb-4">
          <h2 className="text-lg font-medium text-gray-900">Duration</h2>
          <p className="text-sm text-gray-700">{currentExam.duration} minutes</p>
        </div>
        <div className="mb-4">
          <h2 className="text-lg font-medium text-gray-900">Timer</h2>
          <p className="text-sm text-gray-700">{currentExam.timer} minutes</p>
        </div>
        <div className="mb-4">
          <h2 className="text-lg font-medium text-gray-900">Passcode</h2>
          <p className="text-sm text-gray-700">{currentExam.passcode}</p>
        </div>
        <div className="mb-4">
          <h2 className="text-lg font-medium text-gray-900">Questions</h2>
          {currentExam.questions.map((question, questionIndex) => (
            <div key={questionIndex} className="mt-4 border-b border-gray-200 pb-4">
              <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Question {questionIndex + 1}
                </h3>
                <p className="text-sm text-gray-700">{question.questionText}</p>
              </div>
              {question.options.map((option, optionIndex) => (
                <div key={optionIndex} className="mb-2">
                  <h4 className="text-md font-medium text-gray-900">Option {optionIndex + 1}</h4>
                  <p className="text-sm text-gray-700">{option}</p>
                </div>
              ))}
              <div className="mb-4">
                <h4 className="text-md font-medium text-gray-900">Correct Answer</h4>
                <p className="text-sm text-gray-700">{question.correctAnswer}</p>
              </div>
            </div>
          ))}
        </div>
      </>
    )}
  </Modal.Body>
</Modal> */}


      {/* Delete confirmation modal */}
      <Modal show={isDeleteModalOpen} onHide={handleCloseDeleteModal}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure you want to delete this exam?</Modal.Body>
        <Modal.Footer>
          <button
            onClick={handleCloseDeleteModal}
            className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteExam}
            className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Delete
          </button>
        </Modal.Footer>
      </Modal>


      <Modal show={isModalOpen1} onHide={handleCloseModal} size="lg" backdrop={false}>
      <Modal.Header closeButton>
        <Modal.Title>View Exam: {formData.title}</Modal.Title>
        {timer > 0 && ( // Display timer when it's positive
          <div className="mt-4 text-lg font-semibold float-right">
            Time Remaining: <span className="text-red-500">{formatTime(timer)}</span>
          </div>
        )}
      </Modal.Header>
      <Modal.Body>
        {currentExam && (
          <ViewExam
            exam={currentExam}
            handleCloseModal={handleCloseModal}
            handleSubmitExam={handleSubmitExam}
            handleRadioChange={handleRadioChange}
            handleOptionChange={handleOptionChange}
            timer={timer} // Pass the timer value as a prop
            formatTime={formatTime} 
          />
        )}
      </Modal.Body>
    </Modal>



    <Modal show={isModalOpen} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalType === 'add' ? 'Add Exam' : modalType === 'edit' ? 'Edit Exam' : 'View Exam'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {/* Conditional rendering of AddExam based on modalType */}
          {(modalType === 'add' || modalType === 'edit') && (
            <AddExam
            formData={formData}
            handleInputChange={handleInputChange}
            handleQuestionChange={handleQuestionChange}
            removeQuestion={handleRemoveQuestion} // Pass the function as a prop
            handleCloseModal={handleCloseModal}
            isModalOpen={isModalOpen}
            modalType={modalType}
            saveExam={handleSaveExam} // Pass saveExam
              handleOptionChange={handleOptionChange}
              addQuestion={handleAddQuestion} // Add this line
              // removeQuestion={handleRemoveQuestion} // Pass the function as a prop
              // handleSaveExam={handleSaveExam}
              
            />
          )}
          {/* Additional conditions or components for View Exam mode */}
        </Modal.Body>
      </Modal>

    </div>
  );
};

export default ExamList;
