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

const ExamScore = () => {
  const [examResults, setExamResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear()); // State for year filter
  const [currentPage, setCurrentPage] = useState(1);
  const [resultsPerPage] = useState(5);
  const [exams, setExams] = useState([]);
  const role = localStorage.getItem('role');
  const studentID = localStorage.getItem('id');
  const [isLoading, setIsLoading] = useState(true);

  const theme = themes[0];

  useEffect(() => {
    const fetchExamResultsAndExams = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        let resultsUrl;
        // if (role === 'admin') {
          resultsUrl = 'http://localhost:7000/api/examResults';
        // } else {
        //   resultsUrl = `http://localhost:7000/api/examResults/student/${studentID}`;
        // }

        const [resultsResponse, examsResponse] = await Promise.all([
          axios.get(resultsUrl, config),
          axios.get('http://localhost:7000/api/exams', config),
        ]);

        const modifiedExamResults = resultsResponse.data
          .filter(result => result.score >= 600)
          .map((result) => ({
            ...result,
            examTitle: result.examId ? examsResponse.data.find((exam) => exam._id === (result.examId._id || result.examId))?.title || 'Unknown Exam' : 'Unknown Exam',
            formattedDate: new Date(result.takenAt).toLocaleString(),
            studentPhoto: result.studentId?.photo || 'default-photo-url' // Ensure studentId has a photo URL or use a default one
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

  useEffect(() => {
    const results = examResults.filter((result) => {
      const username = result.studentId?.username || '';
      const examYear = new Date(result.takenAt).getFullYear();
      return (
        username.toLowerCase().includes(searchTerm.toLowerCase()) &&
        examYear === selectedYear
      );
    });
    setFilteredResults(results);
  }, [searchTerm, examResults, selectedYear]);

  const indexOfLastResult = currentPage * resultsPerPage;
  const indexOfFirstResult = indexOfLastResult - resultsPerPage;
  const currentResults = filteredResults.slice(indexOfFirstResult, indexOfLastResult);

  const totalPages = Math.ceil(filteredResults.length / resultsPerPage);

  // Get unique years for the dropdown
  const uniqueYears = [...new Set(examResults.map(result => new Date(result.takenAt).getFullYear()))];

  return (
    <div>
      <Sidebar />
      <section className={`${theme.background} ${theme.textColor} dashboard min-h-screen p-4 flex-1`}>
        <Navadmin />
        <h1 className="text-2xl font-bold mb-4 mt-8">High Scoring Results (Above 600)</h1>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Search by username..."
            className="p-2 border rounded"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="p-2 border rounded text-black"
          >
            <option value="">Select Year</option>
            {uniqueYears.map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="min-w-full bg-white text-black divide-y divide-gray-200">
            <thead className={`${theme.primaryColor} text-white`}>
              <tr>
                <th className="py-3 px-4 border-b text-left">Student Photo</th>
                <th className="py-3 px-4 border-b text-left">Student Username</th>
                <th className="py-3 px-4 border-b text-left">Exam Title</th>
                <th className="py-3 px-4 border-b text-left">Score</th>
                <th className="py-3 px-4 border-b text-left">Taken At</th>
              </tr>
            </thead>
            <tbody>
              {currentResults.length > 0 ? (
                currentResults.map((result) => (
                  <tr key={result._id} className="hover:bg-gray-100 transition duration-300">
                    <td className="border px-4 py-2">
                      <img
                        src={`http://localhost:7000/${result.studentPhoto}`}
                        alt={`${result.studentId.username}'s photo`}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    </td>
                    <td className="border px-4 py-2">{result.studentId.username}</td>
                    <td className="border px-4 py-2">{result.examTitle}</td>
                    <td className="border px-4 py-2">{result.score}</td>
                    <td className="border px-4 py-2">{result.formattedDate}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4">No results found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center mt-4">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            className={`${theme.primaryColor} ${theme.textColor} p-2 rounded ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:' + theme.hoverBg}`}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            className={`${theme.primaryColor} ${theme.textColor} p-2 rounded ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:' + theme.hoverBg}`}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </section>
      <Footeradmin />
      <ToastContainer />
    </div>
  );
};

export default ExamScore;
