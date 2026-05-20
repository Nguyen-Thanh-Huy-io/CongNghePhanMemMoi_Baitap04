import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiSearch, FiShoppingCart, FiUser, FiMenu, FiX } from 'react-icons/fi';
import { useAuthStore } from '../store/auth';
import toast from 'react-hot-toast';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, token, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-md">
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex-shrink-0 font-bold text-2xl text-primary">
          ShopHub
        </Link>

        {/* Search Bar - Desktop */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 mx-8">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary"
            >
              <FiSearch size={20} />
            </button>
          </div>
        </form>

        {/* Right Section */}
        <div className="hidden md:flex items-center gap-4">
          {/* Cart */}
          <Link to="/cart" className="relative p-2 hover:bg-gray-100 rounded-lg">
            <FiShoppingCart size={24} />
            <span className="absolute top-0 right-0 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              0
            </span>
          </Link>

          {/* User Account */}
          {token && user ? (
            <div className="flex items-center gap-2">
              {user.avatar && (
                <img
                  src={user.avatar}
                  alt={user.fullName}
                  className="w-8 h-8 rounded-full"
                />
              )}
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">{user.fullName}</span>
                <div className="flex gap-2">
                  <Link to="/profile" className="text-xs text-primary hover:underline">
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-xs text-primary hover:underline"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-primary text-sm">
                Login
              </Link>
              <Link to="/register" className="btn-outline text-sm">
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t bg-white p-4 space-y-4">
          <form onSubmit={handleSearch}>
            <div className="relative">
              <input
                type="text"
                placeholder="Tìm kiếm..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input"
              />
              <button type="submit" className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <FiSearch size={20} />
              </button>
            </div>
          </form>

          <div className="flex gap-2">
            <Link to="/cart" className="btn-primary flex-1 text-center">
              <FiShoppingCart className="inline mr-2" /> Cart
            </Link>
            {token && user ? (
              <button
                onClick={handleLogout}
                className="btn-primary flex-1"
              >
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" className="btn-primary flex-1 text-center">
                  Login
                </Link>
                <Link to="/register" className="btn-outline flex-1 text-center">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
