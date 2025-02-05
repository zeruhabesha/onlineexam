import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Sidebar from './Sidebar';
import Navadmin from './Navadmin';
import 'swiper/css';
import 'swiper/css/autoplay';
import 'swiper/css/effect-fade';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation, EffectFade } from 'swiper/modules';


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

const DashboardStud = () => {
  const [studentInfo, setStudentInfo] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [theme, setTheme] = useState(themes[0]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const announcementsResponse = await axios.get('http://localhost:7000/api/announcements', config);

        console.log('Announcements response:', announcementsResponse.data); // Debugging line
        setAnnouncements(announcementsResponse.data);
      } catch (error) {
        console.error('Error fetching data:', error.response ? error.response.data : error.message);
        toast.error('An error occurred while fetching the data.');
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const storedThemeIndex = localStorage.getItem('themeIndex');
    if (storedThemeIndex) {
      setTheme(themes[storedThemeIndex]);
    }
  }, []);

  const studentProfile = {
    username: localStorage.getItem('username'),
    firstName: localStorage.getItem('firstName'),
    lastName: localStorage.getItem('lastName'),
    email: localStorage.getItem('email'),
    phoneNumber: localStorage.getItem('phoneNumber'),
    department: localStorage.getItem('department'),
    image: localStorage.getItem('image'),
    stream: localStorage.getItem('stream'),
    schoolCode: localStorage.getItem('schoolCode'),
    region: localStorage.getItem('region'),
    zone: localStorage.getItem('zone'),
    city: localStorage.getItem('city'),
    woreda: localStorage.getItem('woreda'),
    role: localStorage.getItem('role'),
  };

  return (
    <div className="p-4">
      <Sidebar />
      <section className={`${theme.background} ${theme.textColor} dashboard min-h-screen p-4 flex-1`}>
        <Navadmin />
        <h1 className="text-3xl font-bold mb-6">Student Dashboard</h1>

        <section className="mb-8 p-4 bg-white shadow-md rounded-lg">
          <h2 className="text-2xl font-semibold mb-4">Profile Overview</h2>
          {studentProfile ? (
            <table className="min-w-full bg-white shadow-md rounded-lg">
              <thead>
                <tr className="border-b">
                  <th className="p-3 text-left">Field</th>
                  <th className="p-3 text-left">Value</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(studentProfile).map(([key, value]) => (
                  <tr key={key} className="border-b">
                    <td className="p-3 font-semibold capitalize">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</td>
                    <td className="p-3">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>Loading profile information...</p>
          )}
        </section>

        <Swiper
  spaceBetween={20}
  slidesPerView={1}
  pagination={{ clickable: true }}
  navigation
  modules={[Autoplay, Pagination, Navigation, EffectFade]} // Add modules here
  autoplay={{ delay: 3000 }} // Example of setting autoplay delay
  effect="fade" // Example of setting the effect
>
  {announcements.map((announcement) => (
    <SwiperSlide key={announcement._id} className="p-4 bg-gray-100 rounded-lg shadow-md">
      <p><strong>{announcement.title}</strong></p>
      <p>{announcement.message}</p>
      <p><strong>Date:</strong> {new Date(announcement.date).toLocaleDateString()}</p>
    </SwiperSlide>
  ))}
</Swiper>


      </section>
    </div>
  );
};

export default DashboardStud;
