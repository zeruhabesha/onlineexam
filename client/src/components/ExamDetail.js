import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navadmin from './Navadmin';
import Sidebar from './Sidebar';
import Footeradmin from './Footeradmin';
import 'bootstrap/dist/css/bootstrap.min.css';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const themes = [
  { background: 'bg-[#1A1A2E]', textColor: 'text-white', primaryColor: '#0F3460', hoverBg: 'hover:bg-[#0F3460]' },
  { background: 'bg-[#461220]', textColor: 'text-white', primaryColor: '#E94560', hoverBg: 'hover:bg-[#E94560]' },
  { background: 'bg-[#192A51]', textColor: 'text-white', primaryColor: '#967AA1', hoverBg: 'hover:bg-[#967AA1]' },
  { background: 'bg-[#F7B267]', textColor: 'text-black', primaryColor: '#F4845F', hoverBg: 'hover:bg-[#F4845F]' },
  { background: 'bg-[#F25F5C]', textColor: 'text-black', primaryColor: '#642B36', hoverBg: 'hover:bg-[#642B36]' },
  { background: 'bg-[#231F20]', textColor: 'text-white', primaryColor: '#BB4430', hoverBg: 'hover:bg-[#BB4430]' },
  { background: 'bg-[#FFFFFF]', textColor: 'text-black', primaryColor: '#D3D3D3', hoverBg: 'hover:bg-[#D3D3D3]' },
  { background: 'bg-[#ADD8E6]', textColor: 'text-black', primaryColor: '#87CEEB', hoverBg: 'hover:bg-[#87CEEB]' },
];

const ExamDetail = () => {
  const [examResults, setExamResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [resultsPerPage] = useState(5);
  const [exams, setExams] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const role = localStorage.getItem('role');
  const studentID = localStorage.getItem('id');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchExamResultsAndExams = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = {
          headers: {
            Authorization: `Bearer ${token}`
          }
        };

        let resultsUrl;
        if (role === 'admin') {
          resultsUrl = 'http://localhost:7000/api/examResults';
        } else {
          resultsUrl = `http://localhost:7000/api/examResults/student/${studentID}`;
        }

        const [resultsResponse, examsResponse] = await Promise.all([
          axios.get(resultsUrl, config),
          axios.get('http://localhost:7000/api/exams', config)
        ]);

        const modifiedExamResults = resultsResponse.data.map(result => ({
          ...result,
          examTitle: result.examId ? examsResponse.data.find(exam => exam._id === (result.examId._id || result.examId))?.title || 'Unknown Exam' : 'Unknown Exam',
          formattedDate: new Date(result.takenAt).toLocaleString(),
        }));

        setExamResults(modifiedExamResults);
        setFilteredResults(modifiedExamResults);
        setExams(examsResponse.data);
      } catch (error) {
        console.error('Error fetching data:', error.response ? error.response.data : error.message);
        toast.error('An error occurred while fetching the data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchExamResultsAndExams();
  }, [role, studentID]);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    filterResults(event.target.value, selectedYear);
  };

  const handleYearChange = (event) => {
    setSelectedYear(event.target.value);
    filterResults(searchTerm, event.target.value);
  };

  const filterResults = (term, year) => {
    let filtered = examResults;
    if (term) {
      filtered = filtered.filter(result =>
        result.studentId && result.studentId.username.toLowerCase().includes(term.toLowerCase())
      );
    }
    if (year) {
      filtered = filtered.filter(result =>
        new Date(result.takenAt).getFullYear().toString() === year
      );
    }
    setFilteredResults(filtered);
    setCurrentPage(1);
  };

  const indexOfLastResult = currentPage * resultsPerPage;
  const indexOfFirstResult = indexOfLastResult - resultsPerPage;
  const currentResults = filteredResults.slice(indexOfFirstResult, indexOfLastResult);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const [navToggle, setNavToggle] = useState(false);
  const toggleNav = () => {
    setNavToggle(!navToggle);
  };

  const theme = themes[0];
  const userRole = localStorage.getItem('role');

  const handleStatusToggle = async (resultId, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      await axios.put(`http://localhost:7000/api/examResults/status/${resultId}`, { status: newStatus }, config);

      setExamResults(prevResults =>
        prevResults.map(result =>
          result._id === resultId ? { ...result, status: newStatus } : result
        )
      );

      setFilteredResults(prevResults =>
        prevResults.map(result =>
          result._id === resultId ? { ...result, status: newStatus } : result
        )
      );

      toast.success('Status updated successfully');
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('An error occurred while updating the status.');
    }
  };

  const highScoringResults = filteredResults.filter(result => result.score > 600);

  const uniqueYears = [...new Set(examResults.map(result => new Date(result.takenAt).getFullYear().toString()))];

  return (
    <div className='flex flex-col min-h-screen'>
      <Sidebar navToggle={navToggle} />
      <section className={`${theme.background} ${theme.textColor} dashboard min-h-screen p-4 flex-1`}>
        <Navadmin />
        <ToastContainer />
        <br /><br /><br />
        <h1 className="text-2xl font-bold mb-4">Exam Results</h1>

        <input
          type="text"
          className="px-4 py-2 rounded-md border-2 border-gray-300 focus:outline-none focus:border-blue-500"
          placeholder="Search by Student Username"
          value={searchTerm}
          onChange={handleSearchChange}
        />

        <select
          className="px-4 py-2 rounded-md border-2 border-gray-300 focus:outline-none focus:border-blue-500 ml-4"
          value={selectedYear}
          onChange={handleYearChange}
        >
          <option value="">All Years</option>
          {uniqueYears.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>

        {userRole === 'admin' && (
          <div className="overflow-x-auto mt-4">
            <table className="min-w-full bg-white text-black divide-y divide-gray-200">
              <thead className={`${theme.primaryColor} text-white`}>
                <tr>
                  <th className="py-3 px-4 border-b text-left">Student Username</th>
                  <th className="py-3 px-4 border-b text-left">Exam Title</th>
                  <th className="py-3 px-4 border-b text-left">Score</th>
                  <th className="py-3 px-4 border-b text-left">Taken At</th>
                  <th className="py-3 px-4 border-b text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {currentResults.map((result) => (
                  <tr key={result._id} className="hover:bg-gray-100 transition duration-300">
                    <td className="border px-4 py-2">{result.studentId ? result.studentId.username : 'Unknown Student'}</td>
                    <td className="border px-4 py-2">{result.examTitle}</td>
                    <td className="border px-4 py-2">{result.score}</td>
                    <td className="border px-4 py-2">{result.formattedDate}</td>
                    <td className="border px-4 py-2">
                      <button
                        onClick={() => handleStatusToggle(result._id, result.status)}
                        className={`px-4 py-2 rounded-md ${result.status === 'active' ? 'bg-green-500' : 'bg-red-500'} text-white`}
                      >
                        {result.status === 'active' ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pagination mt-4">
              {Array.from({ length: Math.ceil(filteredResults.length / resultsPerPage) }, (_, index) => (
                <button
                  key={index}
                  onClick={() => paginate(index + 1)}
                  className={`px-3 py-1 rounded-md ${index + 1 === currentPage ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </div>
        )}

        <h2 className="text-2xl font-bold mt-6 mb-4">High Scoring Results</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white text-black divide-y divide-gray-200">
            <thead className={`${theme.primaryColor} text-white`}>
              <tr>
                <th className="py-3 px-4 border-b text-left">Student Username</th>
                <th className="py-3 px-4 border-b text-left">Exam Title</th>
                <th className="py-3 px-4 border-b text-left">Score</th>
                <th className="py-3 px-4 border-b text-left">Taken At</th>
              </tr>
            </thead>
            <tbody>
              {highScoringResults.map((result) => (
                <tr key={result._id} className="hover:bg-gray-100 transition duration-300">
                  <td className="border px-4 py-2">{result.studentId ? result.studentId.username : 'Unknown Student'}</td>
                  <td className="border px-4 py-2">{result.examTitle}</td>
                  <td className="border px-4 py-2">{result.score}</td>
                  <td className="border px-4 py-2">{result.formattedDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Footeradmin />
    </div>
  );
};

export default ExamDetail;
