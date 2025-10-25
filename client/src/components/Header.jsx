import { FaSearch } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams(window.location.search);
    urlParams.set('searchTerm', searchTerm);
    const searchQuery = urlParams.toString();
    navigate(`/search?${searchQuery}`);
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get('searchTerm');
    if (searchTermFromUrl) {
      setSearchTerm(searchTermFromUrl);
    }
  }, [location.search]);

  return (
    <header className="bg-gradient-to-r from-blue-700 via-blue-800 to-blue-900 shadow-lg sticky top-0 z-50">
      <div className="flex justify-between items-center max-w-6xl mx-auto p-4">
        <Link to="/">
          <h1 className="font-extrabold text-xl sm:text-2xl tracking-wide text-white">
            <span className="text-blue-200">Sahand</span>
            <span className="text-white">Estate</span>
          </h1>
        </Link> 

        <form
          onSubmit={handleSubmit}
          className="bg-white/10 backdrop-blur-lg border border-blue-400/30 p-2 rounded-full flex items-center shadow-inner"
        >
          <input
            type="text"
            placeholder="Search listings..."
            className="bg-transparent focus:outline-none text-white placeholder-blue-200 w-24 sm:w-64 px-2"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit">
            <FaSearch className="text-blue-200 hover:text-white transition-all" />
          </button>
        </form>

        <ul className="flex gap-6 items-center text-white font-medium">
          <Link to="/">
            <li className="hidden sm:inline hover:text-blue-200 transition-all">
              Home
            </li>
          </Link>
          <Link to="/about">
            <li className="hidden sm:inline hover:text-blue-200 transition-all">
              About
            </li>
          </Link>
          <Link to="/profile">
            {currentUser ? (
              <img
                className="rounded-full h-8 w-8 object-cover border-2 border-blue-300 hover:scale-110 transition-transform"
                src={currentUser.avatar}
                alt="profile"
              />
            ) : (
              <li className="hover:text-blue-200 transition-all">Sign in</li>
            )}
          </Link>
        </ul>
      </div>
    </header>
  );
}
