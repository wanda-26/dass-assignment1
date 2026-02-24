import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import EventDetails from './pages/EventDetails';
import BrowseEvents from './pages/BrowseEvents';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';
import ManageClubs from './pages/ManageClubs';
import OngoingEvents from './pages/OngoingEvents';
import ResetRequests from './pages/ResetRequests';
import Clubs from './pages/Clubs';
import Onboarding from './pages/Onboarding';
import OrganizerDetails from './pages/OrganizerDetails';
import OrganizerDashboard from './pages/OrganizerDashboard';
import OrganizerEventEdit from './pages/OrganizerEventEdit';
import OrganizerEventDetails from './pages/OrganizerEventDetails';
import AdminDashboard from './pages/AdminDashboard';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" />;
  }

  
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/events/:id" element={<ProtectedRoute><EventDetails /></ProtectedRoute>} />
        
        {}
        <Route 
          path="/browse-events" 
          element={<ProtectedRoute allowedRoles={['Participant']}><BrowseEvents /></ProtectedRoute>} 
        />
        <Route 
  path="/clubs" 
  element={<ProtectedRoute allowedRoles={['Participant']}><Clubs /></ProtectedRoute>} 
/>
<Route 
  path="/clubs/:id" 
  element={<ProtectedRoute allowedRoles={['Participant']}><OrganizerDetails /></ProtectedRoute>} 
/>
        <Route 
          path="/profile" 
          element={<ProtectedRoute allowedRoles={['Participant', 'Organizer']}><Profile /></ProtectedRoute>} 
        />
        
        {}
        
        
        <Route path="/organizer-dashboard" element={<ProtectedRoute allowedRoles={['Organizer']}><OrganizerDashboard /></ProtectedRoute>} />
        {}
<Route 
  path="/admin/dashboard" 
  element={<ProtectedRoute allowedRoles={['Admin']}><AdminDashboard /></ProtectedRoute>} 
/>
{}
<Route 
  path="/admin/manage-clubs" 
  element={<ProtectedRoute allowedRoles={['Admin']}><ManageClubs /></ProtectedRoute>} 
/>
        <Route 
  path="/ongoing-events" 
  element={<ProtectedRoute allowedRoles={['Organizer']}><OngoingEvents /></ProtectedRoute>} 
/>
        <Route 
  path="/onboarding" 
  element={<ProtectedRoute allowedRoles={['Participant']}><Onboarding /></ProtectedRoute>} 
/>
<Route 
          path="/create-event" 
          element={<ProtectedRoute allowedRoles={['Organizer', 'Admin']}><OrganizerEventEdit /></ProtectedRoute>} 
        />
<Route 
  path="/organizer/events/:id" 
  element={<ProtectedRoute allowedRoles={['Organizer']}><OrganizerEventDetails /></ProtectedRoute>} 
/>
<Route 
  path="/organizer/events/:id/edit" 
  element={<ProtectedRoute allowedRoles={['Organizer']}><OrganizerEventEdit /></ProtectedRoute>} 
/>
        <Route 
          path="/admin/reset-requests" 
          element={<ProtectedRoute allowedRoles={['Admin']}><ResetRequests /></ProtectedRoute>} 
        />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;