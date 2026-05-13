import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      <nav className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex space-x-6 items-center">
            <Link to="/" className="text-xl font-bold text-white tracking-wide">ForecastIQ</Link>
            <Link to="/" className="text-gray-300 hover:text-white transition">Dashboard</Link>
            <Link to="/forecasts" className="text-gray-300 hover:text-white transition">History</Link>
            {(role === 'ADMIN' || role === 'ANALYST') && (
              <Link to="/forecasts/new" className="text-gray-300 hover:text-white transition">Entry</Link>
            )}
            {role === 'ADMIN' && (
              <Link to="/settings" className="text-gray-300 hover:text-white transition">Settings</Link>
            )}
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-400 border border-gray-600 px-2 py-0.5 rounded bg-gray-700">{role}</span>
            <button onClick={handleLogout} className="text-sm bg-gray-700 hover:bg-red-600/80 px-3 py-1 rounded transition">Logout</button>
          </div>
        </div>
      </nav>
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
