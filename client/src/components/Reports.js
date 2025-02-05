import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Navadmin from './Navadmin';
import Sidebar from './Sidebar';
import Footeradmin from './Footeradmin';
import { Bar } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Register necessary chart components
Chart.register(...registerables);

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

const Reports = () => {
  const [announcementsCount, setAnnouncementsCount] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);
  const [materialsCount, setMaterialsCount] = useState(0);
  const [examPassRates, setExamPassRates] = useState([]);
  const [topScoresByYear, setTopScoresByYear] = useState([]);
  const [theme, setTheme] = useState(themes[0]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const chartRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const resultsPerPage = 5; // Number of results per page

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Unauthorized: Missing token');
      }

      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      // Fetch announcements count
      const announcementsResponse = await axios.get('http://localhost:7000/api/reports/count/announcements', config);
      setAnnouncementsCount(announcementsResponse.data.count || 0);

      // Fetch students count
      const studentsResponse = await axios.get('http://localhost:7000/api/reports/count/students', config);
      setStudentsCount(studentsResponse.data.count || 0);

      // Fetch materials count
      const materialsResponse = await axios.get('http://localhost:7000/api/reports/count/reading-materials', config);
      setMaterialsCount(materialsResponse.data.count || 0);

      // Fetch exam results
      const examsResponse = await axios.get('http://localhost:7000/api/reports/report', config);
      setExamPassRates(examsResponse.data.examPassRates || []);
      setTopScoresByYear(examsResponse.data.topScoresByYear || []);
    } catch (error) {
      console.error('Error fetching data:', error);

      if (error.response && error.response.status === 401) {
        toast.error("Unauthorized: Please log in again.");
      } else {
        toast.error(error.response?.data?.message || error.message || 'An error occurred while fetching data.');
      }
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleThemeChange = (index) => {
    if (themes[index]) {
      setTheme(themes[index]);
      localStorage.setItem('themeIndex', index);
    }
  };

  const passRateData = {
    labels: examPassRates.map(result => result.examTitle),
    datasets: [
      {
        label: 'Pass Rate',
        data: examPassRates.map(result => result.passRate),
        backgroundColor: theme.primaryColor,
      },
    ],
  };

  const options = {
    scales: {
      x: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Exam Names',
        },
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Pass Rate (%)',
        },
        min: 0,
        max: 100,
        ticks: {
          stepSize: 10,
        },
      },
    },
  };

  useEffect(() => {
    const fetchDataAndCreateChart = async () => {
      try {
        if (examPassRates.length > 0) {
          const ctx = chartRef.current.getContext('2d');

          if (chartRef.current && chartRef.current.destroy) {
            chartRef.current.destroy();
          }

          chartRef.current = new Chart(ctx, {
            type: 'bar',
            data: passRateData,
            options: options,
          });
        }
      } catch (error) {
        console.error('Error creating chart:', error);
      }
    };

    fetchDataAndCreateChart();

    return () => {
      if (chartRef.current && chartRef.current.destroy) {
        chartRef.current.destroy();
      }
    };
  }, [examPassRates]);

  // Search and Pagination Logic
  const filteredTopScores = topScoresByYear.filter(yearlyResult => 
    yearlyResult.topScores.some(scoreDetail =>
      scoreDetail.studentId.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scoreDetail.examId.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      yearlyResult._id.toString().includes(searchQuery)
    )
  );

  const paginatedResults = filteredTopScores.slice(
    (currentPage - 1) * resultsPerPage,
    currentPage * resultsPerPage
  );

  const totalPages = Math.ceil(filteredTopScores.length / resultsPerPage);

  return (
    <div className={`flex flex-col ${theme.background} ${theme.textColor}`}>
      <div className="flex">
        <Sidebar />
        <div className="flex-1">
          <Navadmin />
          <div className="p-4">
            <h1 className="text-black font-bold mb-4">Reports</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {isLoading ? (
                <div className="p-4 rounded-lg shadow-md">
                  <h2 className="text-lg text-black font-bold">Loading...</h2>
                </div>
              ) : error ? (
                <div className="p-4 rounded-lg shadow-md">
                  <h2 className="text-black font-bold text-red-500">{error}</h2>
                </div>
              ) : (
                <>
                  <div className={`p-4 rounded-lg shadow-md ${theme.beforeBg}`}>
                    <h2 className="text-lg text-black font-bold">Announcements Count</h2>
                    <p className="text-black">{announcementsCount}</p>
                  </div>
                  <div className={`p-4 rounded-lg shadow-md ${theme.beforeBg}`}>
                    <h2 className="text-lg text-black font-bold">Students Count</h2>
                    <p className="text-black">{studentsCount}</p>
                  </div>
                  <div className={`p-4 rounded-lg shadow-md ${theme.beforeBg}`}>
                    <h2 className="text-lg text-black font-bold">Reading Materials Count</h2>
                    <p className="text-black">{materialsCount}</p>
                  </div>
                </>
              )}
            </div>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="p-4 rounded-lg shadow-md">
                <h2 className="text-lg text-black font-bold mb-4">Exam Pass Rates</h2>
                <div className="h-64">
                  {examPassRates.length > 0 ? (
                    <canvas ref={chartRef} />
                  ) : (
                    <p className="text-black">No exam pass rate data available.</p>
                  )}
                </div>
              </div>
              <div className="p-4 rounded-lg shadow-md">
                <h2 className="text-lg text-black font-bold mb-4">Top Scores by Year</h2>
                <input
                  type="text"
                  placeholder="Search by student name, exam title, or year"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="p-2 border border-gray-300 rounded mb-4 w-full"
                />
                {paginatedResults.map((yearlyResult, index) => (
                  <div key={index} className="mb-4">
                    <h3 className="text-black font-semibold">Year: {yearlyResult._id}</h3>
                    <ul className="text-black list-disc pl-4">
                      {yearlyResult.topScores.map((scoreDetail, idx) => (
                        <li key={idx}>
                          Student: {scoreDetail.studentId.username}, Score: {scoreDetail.score}, Exam: {scoreDetail.examId.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="flex justify-between mt-4">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className={`p-2 rounded ${theme.hoverBg}`}
                  >
                    Previous
                  </button>
                  <span className="text-black">{currentPage} of {totalPages}</span>
                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className={`p-2 rounded ${theme.hoverBg}`}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
            <div className="flex space-x-4 mt-6">
              {themes.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleThemeChange(index)}
                  className={`w-6 h-6 rounded-full ${themes[index].background}`}
                />
              ))}
            </div>
          </div>
          <Footeradmin />
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} newestOnTop closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
    </div>
  );
};

export default Reports;
