import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navadmin from './Navadmin';
import Sidebar from './Sidebar';
import Footeradmin from './Footeradmin';
import { Modal, Button } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';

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

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [theme, setTheme] = useState(themes[0]);
  const [themeIndex, setThemeIndex] = useState(0);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [modalType, setModalType] = useState('add');
  const [modalData, setModalData] = useState({ title: '', content: '', image: null });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [announcementsPerPage] = useState(5); // Number of announcements per page

  useEffect(() => {
    const storedThemeIndex = localStorage.getItem('themeIndex');
    if (storedThemeIndex && themes[storedThemeIndex]) {
      setTheme(themes[storedThemeIndex]);
      setThemeIndex(Number(storedThemeIndex));
    }
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await axios.get('http://localhost:7000/api/announcements', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setAnnouncements(response.data);
    } catch (error) {
      console.error('Failed to fetch announcements', error);
    }
  };

  const handleThemeChange = (index) => {
    if (themes[index]) {
      setTheme(themes[index]);
      setThemeIndex(index);
      localStorage.setItem('themeIndex', index);
    }
  };

  const openModal = (type, announcement = { title: '', content: '', image: null }) => {
    setModalType(type);
    setModalData(announcement);
    setModalIsOpen(true);
  };

  const closeModal = () => {
    setModalIsOpen(false);
    setModalData({ title: '', content: '', image: null });
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setModalData(prevData => ({
      ...prevData,
      [name]: files ? files[0] : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', modalData.title);
    formData.append('content', modalData.content);
    if (modalData.image) {
      formData.append('image', modalData.image);
    }

    try {
      const headers = {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'multipart/form-data'
      };

      if (modalType === 'add') {
        await axios.post('http://localhost:7000/api/announcements', formData, { headers });
      } else {
        await axios.put(`http://localhost:7000/api/announcements/${modalData._id}`, formData, { headers });
      }
      closeModal();
      fetchAnnouncements();
    } catch (error) {
      console.error('Failed to save announcement', error);
    }
  };

  const deleteAnnouncement = async (id) => {
    try {
      await axios.delete(`http://localhost:7000/api/announcements/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchAnnouncements();
    } catch (error) {
      console.error('Failed to delete announcement', error);
    }
  };

  const userRole = localStorage.getItem('role');

  const [navToggle, setNavToggle] = useState(false);
 
  const toggleNav = () => {
    setNavToggle(!navToggle);
  };

  // Pagination logic
  const indexOfLastAnnouncement = currentPage * announcementsPerPage;
  const indexOfFirstAnnouncement = indexOfLastAnnouncement - announcementsPerPage;
  const currentAnnouncements = announcements.slice(indexOfFirstAnnouncement, indexOfLastAnnouncement);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className='flex flex-col min-h-screen'>
      <Sidebar navToggle={navToggle} />     
      <section className={`${theme.background} ${theme.textColor} dashboard min-h-screen p-4 flex-1`}>
        <Navadmin />
        {/* <ToastContainer /> */}
        <br/><br/><br/>
        <h1 className="text-3xl font-bold mb-4">Announcements</h1>
        <div className="flex justify-end mb-4">
          {userRole === 'admin' && (
            <Button variant="primary" onClick={() => openModal('add')}>
              Add Announcement
            </Button>
          )}
        </div>
        <div className="bg-white p-4 rounded shadow-md">
          <h2 className="text-xl font-semibold mb-4">Latest Announcements</h2>
          {currentAnnouncements.length === 0 ? (
            <p>No announcements available</p>
          ) : (
            <div className="card-columns">
              {currentAnnouncements.map((announcement) => (
                <div key={announcement._id} className="card mb-4">
                  {announcement.image && (
                    <img src={`http://localhost:7000/${announcement.image}`} className="card-img-top" alt={announcement.title} />
                  )}
                  <div className="card-body">
                    <h5 className="card-title">{announcement.title}</h5>
                    <p className="card-text">{announcement.content}</p>
                    <p className="card-text">
                      <small className="text-muted">Created At: {new Date(announcement.createdAt).toLocaleString()}</small>
                    </p>
                    {userRole === 'admin' && (
                      <div>
                        <Button variant="link" onClick={() => openModal('edit', announcement)} className="p-0">
                          Edit
                        </Button>
                        <Button variant="link" onClick={() => deleteAnnouncement(announcement._id)} className="text-danger p-0 ml-2">
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          {/* Pagination */}
          <div className="flex justify-center mt-4">
            <nav>
              <ul className="pagination">
                {[...Array(Math.ceil(announcements.length / announcementsPerPage)).keys()].map(number => (
                  <li key={number} className={`page-item ${currentPage === number + 1 ? 'active' : ''}`}>
                    <Button className="page-link" onClick={() => paginate(number + 1)}>
                      {number + 1}
                    </Button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
        <div className='mt-40 mb-0'>
          <Footeradmin />
        </div>
      </section>

      {/* Modal for Add/Edit Announcement */}
      <Modal show={modalIsOpen} onHide={closeModal}>
        <Modal.Header closeButton>
          <Modal.Title>{modalType === 'add' ? 'Add Announcement' : 'Edit Announcement'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
              <input
                type="text"
                id="title"
                name="title"
                value={modalData.title}
                onChange={handleChange}
                className="mt-1 p-2 border border-gray-300 rounded w-full"
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="content" className="block text-sm font-medium text-gray-700">Content</label>
              <textarea
                id="content"
                name="content"
                value={modalData.content}
                onChange={handleChange}
                rows="4"
                className="mt-1 p-2 border border-gray-300 rounded w-full"
                required
              ></textarea>
            </div>
            <div className="mb-4">
              <label htmlFor="image" className="block text-sm font-medium text-gray-700">Image</label>
              <input
                type="file"
                id="image"
                name="image"
                onChange={handleChange}
                className="mt-1 p-2 border border-gray-300 rounded w-full"
              />
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={closeModal} className="mr-2">
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {modalType === 'add' ? 'Add' : 'Save'}
              </Button>
            </div>
          </form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Announcements;
