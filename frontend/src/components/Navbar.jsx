import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');

  
  if (!token || location.pathname === '/login' || location.pathname === '/register') return null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <nav className="bg-gray-900 text-white shadow-lg border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {}
          <div className="flex-shrink-0 font-bold text-xl tracking-wider text-blue-400">
            FELICITY EMS
          </div>

          {}
          <div className="hidden md:flex space-x-6 font-medium text-sm">
           
            {}
            {role === 'Participant' && (
              <>
                <Link to="/dashboard" className="hover:text-blue-400 transition">Dashboard</Link>
                <Link to="/browse-events" className="hover:text-blue-400 transition">Browse Events</Link>
                <Link to="/clubs" className="hover:text-blue-400 transition">Clubs/Organizers</Link>
                <Link to="/profile" className="hover:text-blue-400 transition">Profile</Link>
              </>
            )}

            {}
            {role === 'Organizer' && (
              <>
                <Link to="/organizer-dashboard" className="hover:text-blue-300 transition">Dashboard</Link>
                <Link to="/create-event" className="hover:text-blue-300 transition">Create Event</Link>
                <Link to="/ongoing-events" className="hover:text-blue-300 transition">Ongoing Events</Link>
                <Link to="/profile" className="hover:text-blue-300 transition">Profile</Link>
              </>
            )}

            {}
            {role === 'Admin' && (
              <>
                <Link to="/admin/dashboard" className="hover:text-blue-300 transition">Dashboard</Link>
                <Link to="/admin/manage-clubs" className="hover:text-blue-300 transition">Manage Clubs</Link>
                <Link to="/admin/reset-requests" className="hover:text-blue-300 transition">Reset Requests</Link>
              </>
            )}
          </div>

          {}
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400 border-r border-gray-600 pr-4">Role: {role}</span>
            <button 
              onClick={handleLogout} 
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm font-bold transition shadow"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;