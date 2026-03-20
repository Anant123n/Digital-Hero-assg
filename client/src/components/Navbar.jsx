import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Trophy, Menu, X, LogOut, User, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout, isAdmin } = useApp();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-emerald-800/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-emerald-500/20 rounded-lg border border-emerald-500/30 group-hover:border-emerald-400/60 transition-all">
              <Trophy className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              Golf<span className="text-emerald-400">Charity</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/draws" className="text-gray-300 hover:text-emerald-400 transition-colors text-sm font-medium">Draws</Link>
            <Link to="/charities" className="text-gray-300 hover:text-emerald-400 transition-colors text-sm font-medium">Charities</Link>
            <Link to="/pricing" className="text-gray-300 hover:text-emerald-400 transition-colors text-sm font-medium">Pricing</Link>

            {user ? (
              <div className="flex items-center gap-4">
                {isAdmin && (
                  <Link to="/admin" className="flex items-center gap-1 text-amber-400 hover:text-amber-300 text-sm font-medium transition-colors">
                    <LayoutDashboard className="w-4 h-4" />Admin
                  </Link>
                )}
                <Link to="/dashboard" className="flex items-center gap-1 text-gray-300 hover:text-emerald-400 text-sm font-medium transition-colors">
                  <User className="w-4 h-4" />{user.name.split(' ')[0]}
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 px-4 py-2 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition-all text-sm"
                >
                  <LogOut className="w-4 h-4" />Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-gray-300 hover:text-white text-sm font-medium transition-colors">Login</Link>
                <Link to="/register" className="px-4 py-2 bg-emerald-500 text-black font-semibold rounded-lg hover:bg-emerald-400 transition-all text-sm shadow-lg shadow-emerald-500/30">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile burger */}
          <button className="md:hidden text-gray-300 hover:text-white" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-emerald-800/30 py-4 space-y-3">
            <Link to="/draws" className="block text-gray-300 hover:text-emerald-400 py-2 text-sm" onClick={() => setMenuOpen(false)}>Draws</Link>
            <Link to="/charities" className="block text-gray-300 hover:text-emerald-400 py-2 text-sm" onClick={() => setMenuOpen(false)}>Charities</Link>
            <Link to="/pricing" className="block text-gray-300 hover:text-emerald-400 py-2 text-sm" onClick={() => setMenuOpen(false)}>Pricing</Link>
            {user ? (
              <>
                {isAdmin && <Link to="/admin" className="block text-amber-400 py-2 text-sm" onClick={() => setMenuOpen(false)}>Admin</Link>}
                <Link to="/dashboard" className="block text-gray-300 hover:text-emerald-400 py-2 text-sm" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                <button onClick={handleLogout} className="text-red-400 text-sm">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block text-gray-300 py-2 text-sm" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/register" className="block py-2 px-4 bg-emerald-500 text-black font-semibold rounded-lg text-sm text-center" onClick={() => setMenuOpen(false)}>Get Started</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
