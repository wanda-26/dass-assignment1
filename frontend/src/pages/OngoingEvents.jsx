import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const OngoingEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await API.get('/events/organizer-events');
        
        
        
        
        
        const now = new Date();
        const activeEvents = data.filter(e => 
          (e.status === 'Published' || e.status === 'Ongoing') && 
          new Date(e.eventStartDate) <= now && 
          new Date(e.eventEndDate) > now
        );
        
        setEvents(activeEvents);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch ongoing events", error);
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  if (loading) return <div className="p-8 min-h-screen bg-gray-900 text-white text-center text-xl">Loading Active Events...</div>;

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold text-blue-400 border-b border-gray-700 pb-4">Ongoing Events (Live Now)</h1>
        
        {events.length === 0 ? (
          <div className="bg-gray-800 p-10 rounded-lg border border-gray-700 text-center">
            <p className="text-gray-400 text-lg">No events are currently live.</p>
            <p className="text-gray-500 text-sm mt-2">Events will appear here once they are live and running!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div key={event._id} className="bg-gray-800 p-6 rounded-lg shadow-lg border border-green-900/50 flex flex-col justify-between hover:border-green-500 transition">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-bold truncate pr-2">{event.name}</h3>
                    <span className="px-2 py-1 text-xs font-bold rounded uppercase bg-green-600 text-white animate-pulse">
                      Live Now
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-2">📅 Started: {new Date(event.eventStartDate).toLocaleDateString()}</p>
                  <p className="text-gray-400 text-sm mb-6">👥 {event.participants?.length || 0} Registered</p>
                </div>

                <button 
                  onClick={() => navigate(`/organizer/events/${event._id}`)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded font-bold transition shadow"
                >
                  Manage Live Event
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OngoingEvents;