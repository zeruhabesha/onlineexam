import React from 'react';
import NavbarPage from './Navbarpage';
import { Link } from 'react-router-dom'; // Assuming you use React Router for navigation
import MaterialImage from './image/maxresdefault.jpg';
import ScheduleImage from './image/NEAEA-gov-et-2020-Ethiopian-Grade-12-National-Exam-Matric-EUEE-Time-Table-የ-12ኛ-ክፍል-ሀገር-አቀፍ-ፈተና-መስጫ-የገዜ-ሰሌዳ-2012-ትምህርት-ዘመን.jpg';
import AnnouncementImage from './image/NEAEA-Grade-12-Result-app.neaea_.gov_.et_.png';
import { useState } from 'react';
import "react-responsive-carousel/lib/styles/carousel.min.css"; // requires a loader
import { Carousel } from 'react-responsive-carousel';
import { IoIosArrowDropleftCircle , IoIosArrowDroprightCircle } from "react-icons/io";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";

const HomePage = () => {

  const images = [
    {
      image: 'https://moe.gov.et/storage/Slide/std2_1617878215.jpg',
      text: 'Welcome to Ministry of Education Website',
      subtitle: ' FDRE Ministry of Education is a Governmental Organization Headquartered in Arada sub-city, Addis Ababa, Ethiopia'
    },
    {
      image: process.env.PUBLIC_URL + '/images/pc.jpg',
      text: 'Ministry of Education',
      subtitle: ' This is an online examination platform for Ethiopian University Entrance Examination'
    },
    {
      image:process.env.PUBLIC_URL + '/images/student.jpg',
      text: 'Service',
      subtitle: 'The services provided are conducting exams, publishing results and providing resources useful for preparation'
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? images.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const nextSlide = () => {
    const isLastSlide = currentIndex === images.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  return (
    <div>
      <NavbarPage />
      <div className="relative w-full h-full overflow-hidden">
      <div
        className="flex transition-transform duration-300 ease-in-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {images.map((image, index) => (
          <div key={index} className="w-full h-screen flex-shrink-0 relative">
            <div
              className="w-full h-full bg-cover bg-center"
              style={{ backgroundImage: `url(${image.image})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
            >
              <div className="absolute inset-0 bg-black bg-opacity-50 items-center justify-center">
                <h2 className="text-gray-300 text-5xl font-bold pt-64 text-center ">{image.text}</h2>
               <p className='text-gray-200 text-wrap p-16 pb-0 pt-14 text-center text-2xl'>{image.subtitle}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button
        className="absolute top-1/2 left-0 transform -translate-y-1/2 bg-gray-800 bg-opacity-50 text-white p-2"
        onClick={prevSlide}
      >
       <IoIosArrowDropleftCircle className='h-10 w-10'/>
      </button>
      <button
        className="absolute top-1/2 right-0 transform -translate-y-1/2 bg-gray-800 bg-opacity-50 text-white p-2"
        onClick={nextSlide}
      >
        <IoIosArrowDroprightCircle className='h-10 w-10'/>
      </button>
    </div>


      {/*body */}
      <div className="mx-auto px-4 py-8">
       

       

        {/* Main Content Grid */}
        <div className="grid grid-cols-2 md:grid-cols-2 gap-8 mt-16 ">
          {/* Left Sidebar */}
         

          {/* Main Content Area */}
          <div className="">
            {/* Materials Section */}
            <section id="materials" className="slide-in-bottom">
              <h2 className="text-3xl font-semibold text-gray-800 mb-4 font-sans">Materials</h2>
              <div className="bg-white p-6 rounded-lg shadow-md flex items-center">
                <div className="flex-1">
                  <p className="text-gray-700 mb-4 text-xl">
                    The Materials section provides access to all essential study materials including lecture notes, textbooks, and reference guides. This centralized resource hub ensures that students have all the tools they need to succeed in their exams.
                  </p>
                  <Link to="/materialpage" className="text-blue-600 hover:text-blue-700 no-underline font-medium">Explore Materials &rarr;</Link>
                </div>
                <img src={MaterialImage} alt="Materials" className="w-32 h-32 rounded-md object-cover ml-4 hidden md:block" />
              </div>
            </section>
            </div>

            {/* Schedule Section */}
            <div>
            <section id="schedule" className="slide-in-bottom">
              <h2 className="text-3xl font-semibold text-gray-800 mb-4 font-sans">Schedule</h2>
              <div className="bg-white p-6 rounded-lg shadow-md flex items-center">
                <div className="flex-1">
                  <p className="text-gray-700 mb-4 text-xl">
                    Our Schedule section helps you keep track of important dates, deadlines, and events. Stay organized with up-to-date information on exam dates and other critical schedules.
                  </p>
                  <Link to="/schedulepage" className="text-blue-600 hover:text-blue-700 no-underline font-medium">View Schedule &rarr;</Link>
                </div>
                <img src={ScheduleImage} alt="Schedule" className="w-32 h-32 rounded-md object-cover ml-4 hidden md:block" />
              </div>
            </section>
            </div>

            {/* Announcements Section */}
            <div>
            <section id="announcements" className="slide-in-bottom">
              <h2 className="text-3xl font-semibold text-gray-800 mb-4 font-sans">Announcements</h2>
              <div className="bg-white p-6 rounded-lg shadow-md flex items-center">
                <div className="flex-1">
                  <p className="text-gray-700 mb-4 text-xl">
                    Stay updated with the latest announcements. This section is your go-to place for important updates, policy changes, system alerts, and exam reminders.
                  </p>
                  <Link to="/announcementpage" className="text-blue-600 hover:text-blue-700 no-underline font-medium">Read More &rarr;</Link>
                </div>
                <img src={AnnouncementImage} alt="Announcements" className="w-32 h-32 rounded-md object-cover ml-4 hidden md:block" />
              </div>
            </section>
            </div>

          
        </div>
       
      </div>
      <footer className='bg-gray-100 px-5 my-3 py-3'>
        <div className='grid grid-cols-4 gap-10 text-black'>
          <div className='flex items-center gap-3 py-6'>
             <img className='w-14 h-14 rounded-md' src='images/flagE.jpg' alt=''/>
             <div className='items-center pt-3'>
             <h1 className='text-2xl font-sans font-bold'>Ministry of Education</h1>
             <p className='text-lg'>Addis Ababa, Ethiopia. 4kilo, Arada subcity</p>
             
             </div>

          </div>
          <div>
            <h2>Quick Links</h2>
            <ul className='font-sans text-xl'>
             <Link to="/"> <li className='flex items-center hover:text-blue-500 hover:cursor-pointer hover:underline'><MdOutlineKeyboardArrowRight />Home</li></Link>
             <Link to="/announcementpage"> <li  className='flex items-center hover:text-blue-500 hover:cursor-pointer hover:underline'><MdOutlineKeyboardArrowRight />Announcements</li></Link>
             <Link  to="/materialpage"> <li  className='flex items-center hover:text-blue-500 hover:cursor-pointer hover:underline'><MdOutlineKeyboardArrowRight />Materials</li></Link>
             <Link  to="/about"><li  className='flex items-center hover:text-blue-500 hover:cursor-pointer hover:underline '><MdOutlineKeyboardArrowRight />About us</li></Link>
            </ul>
          </div>

          <div>
            <h2>National Education Assessment and Examination Agency</h2>
           
              <p className='font-sans text-xl mt-4'>5kilo, Arada subcity, Addis Ababa, Ethiopia</p> 
          </div>

          <div className=''>
            <h2 className='text-start'>Contact us</h2>
            <ul className='mt-3 text-start'>
              <li className='flex gap-3 font-bold text-xl'>Phone: <p className='text-xl font-normal'>tel:+251111565529
                <span className='block'>tel:+251111553133</span>
                </p>
                
              </li>
              <li className='flex gap-3 font-bold text-xl'>
                Email: <p className='text-xl font-normal'>
                info@moe.gov.et
                <span className='block'>moff@gmail.com</span>
                </p>
              </li>

             
            </ul>
          </div>

        </div>
          <h1 className='text-white'></h1>
        </footer>
    </div>
  );
};

export default HomePage;
