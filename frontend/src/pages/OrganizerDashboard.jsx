import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';


const OrganizerDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const now = new Date();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await API.get('/events/organizer-events');
        setEvents(data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch organizer events", error);
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  
  
  const completedEvents = events.filter(e => e.status === 'Closed' || new Date(e.eventEndDate) < new Date());
  
  const totalRegistrations = events.reduce((sum, event) => sum + (event.participants?.length || 0), 0);
  
  
  const totalRevenue = events.reduce((sum, event) => {
    const participantsCount = event.participants?.length || 0;
    if (event.type === 'Normal') {
      return sum + (participantsCount * (event.registrationFee || 0));
    }
    
    
    return sum; 
  }, 0);

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto space-y-10">
        
        <div className="flex justify-between items-center border-b border-gray-700 pb-6">
          <h1 className="text-4xl font-bold text-blue-400">Organizer Dashboard</h1>
          <button 
            onClick={() => navigate('/create-event')}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded font-bold transition shadow-lg"
          >
            + Create New Event
          </button>
        </div>

        {}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">📊 Overall Analytics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-lg">
              <p className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Total Events</p>
              <p className="text-4xl font-bold text-blue-400">{events.length}</p>
            </div>
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-lg">
              <p className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Total Registrations</p>
              <p className="text-4xl font-bold text-purple-400">{totalRegistrations}</p>
            </div>
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-lg">
              <p className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Estimated Revenue</p>
              <p className="text-4xl font-bold text-green-400">₹{totalRevenue}</p>
            </div>
          </div>
        </section>

        {}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">🎪 My Events</h2>
          {events.length === 0 ? (
            <div className="bg-gray-800 p-10 rounded-lg border border-gray-700 text-center">
              <p className="text-gray-400 text-lg mb-4">You haven't created any events yet.</p>
              <button onClick={() => navigate('/create-event')} className="text-blue-400 hover:underline">Create your first event →</button>
            </div>
          ) : (
            <div className="flex overflow-x-auto gap-6 pb-6 snap-x custom-scrollbar">
              {events.map((event) => {
                const now = new Date();
const isPassed = new Date(event.eventEndDate) < now;
const isLive = new Date(event.eventStartDate) <= now && !isPassed;

let statusColor = 'bg-gray-700 text-gray-300';
let statusText = event.status;


if (event.status === 'Draft') {
    statusColor = 'bg-yellow-900 text-yellow-200';
} else if (isPassed || event.status === 'Closed') {
    statusColor = 'bg-red-900 text-red-200';
    statusText = 'Closed';
} else if (isLive && (event.status === 'Published' || event.status === 'Ongoing')) {
    statusColor = 'bg-green-900 text-green-200';
    statusText = 'Ongoing'; 
} else if (event.status === 'Published') {
    statusColor = 'bg-blue-900 text-blue-200';
    statusText = 'Published'; 
}
                return (
                  <div key={event._id} className="min-w-[350px] bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700 flex flex-col justify-between snap-center flex-shrink-0 hover:border-blue-500 transition">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-xl font-bold truncate pr-2" title={event.name}>{event.name}</h3>
                        <span className={`px-2 py-1 text-xs font-bold rounded uppercase tracking-wider ${statusColor}`}>
    {statusText}
  </span>
                      </div>
                      
                      <div className="space-y-2 mb-6">
                        <p className="text-gray-400 text-sm">🎟️ Type: <span className="text-white font-medium">{event.type}</span></p>
                        <p className="text-gray-400 text-sm">📅 Date: <span className="text-white font-medium">{new Date(event.eventStartDate).toLocaleDateString()}</span></p>
                        <p className="text-gray-400 text-sm">👥 Registered: <span className="text-white font-medium">{event.participants?.length || 0} / {event.registrationLimit === 0 ? '∞' : event.registrationLimit}</span></p>
                      </div>
                    </div>

                    <button 
                      onClick={() => navigate(`/organizer/events/${event._id}`)}
                      className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded font-bold transition shadow"
                    >
                      Manage Event
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

      </div>
    </div>
  );
};

export default OrganizerDashboard;