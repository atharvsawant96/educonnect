import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BookOpen, LogOut, User, Menu, X } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="bg-indigo-600 text-white p-2 rounded-xl">
              <BookOpen size={24} />
            </div>
            <div>
              <span className="font-bold text-2xl text-gray-900">EduConnect</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
              <span className="px-4 py-2 hover:bg-gray-100 rounded-lg cursor-pointer transition">Home</span>
              <span className="px-4 py-2 hover:bg-gray-100 rounded-lg cursor-pointer transition">My Classes</span>
              <span className="px-4 py-2 hover:bg-gray-100 rounded-lg cursor-pointer transition">Calendar</span>
            </div>

            {/* User Info */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-800">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role?.toLowerCase()}</p>
              </div>

              <div className="w-9 h-9 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-semibold border-2 border-white shadow">
                {user?.name?.charAt(0).toUpperCase()}
              </div>

              <button
                onClick={handleLogout}
                className="text-gray-500 hover:text-red-600 transition p-2"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t bg-white">
          <div className="px-6 py-4 space-y-4">
            <div className="flex flex-col gap-2">
              <span className="py-3 px-4 hover:bg-gray-100 rounded-lg block">Home</span>
              <span className="py-3 px-4 hover:bg-gray-100 rounded-lg block">My Classes</span>
              <span className="py-3 px-4 hover:bg-gray-100 rounded-lg block">Calendar</span>
            </div>
            
            <div className="pt-4 border-t">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 text-red-600 font-medium py-3"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}