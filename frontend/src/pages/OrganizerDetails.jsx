import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api';

const OrganizerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [club, setClub] = useState(null);
  const [clubEvents, setClubEvents] = useState({ upcoming: [], past: [] });
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    const fetchOrganizerData = async () => {
      try {
        
        const clubsRes = await API.get('/auth/clubs');
        const foundClub = clubsRes.data.find(c => c._id === id);
        setClub(foundClub);

        
        const profileRes = await API.get('/auth/profile');
        const followingArray = profileRes.data.following?.map(c => c._id || c) || [];
        setIsFollowing(followingArray.includes(id));

        
        const eventsRes = await API.get('/events');
        const organizerEvents = eventsRes.data.filter(e => e.organizer?._id === id);

        
        const now = new Date();
        const upcoming = organizerEvents.filter(e => new Date(e.eventEndDate) > now);
        const past = organizerEvents.filter(e => new Date(e.eventEndDate) <= now);

        setClubEvents({ upcoming, past });
      } catch (error) {
        console.error("Failed to load organizer details", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizerData();
  }, [id]);

  const handleToggleFollow = async () => {
    try {
      await API.post(`/auth/clubs/${id}/follow`);
      setIsFollowing(!isFollowing);
    } catch (error) {
      console.error("Failed to toggle follow", error);
    }
  };

  if (!club) return <div className="p-8 text-red-400 text-center text-xl">Organizer not found.</div>;

  const displayEvents = activeTab === 'upcoming' ? clubEvents.upcoming : clubEvents.past;

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <button 
          onClick={() => navigate('/clubs')}
          className="text-gray-400 hover:text-white transition flex items-center gap-2"
        >
          ← Back to Clubs
        </button>

        {}
        <div className="bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">{club.firstName} {club.lastName}</h1>
            <span className="inline-block px-3 py-1 text-sm font-bold rounded uppercase tracking-wide bg-purple-900 text-purple-200 mb-4">
              {club.category || 'General'}
            </span>
            <p className="text-gray-300 mb-2 max-w-2xl">
              {club.organizerFields?.description || "This organizer hasn't added a description yet."}
            </p>
            <p className="text-blue-400 font-medium text-sm">
              Contact: <a href={`mailto:${club.email}`} className="hover:underline">{club.email}</a>
            </p>
          </div>
          
          <button 
            onClick={handleToggleFollow}
            className={`px-8 py-3 rounded font-bold shadow-lg transition whitespace-nowrap ${
              isFollowing 
                ? 'bg-gray-700 text-white hover:bg-gray-600' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isFollowing ? 'Unfollow' : 'Follow'}
          </button>
        </div>

        {}
        <div className="bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-700">
          <div className="flex gap-4 border-b border-gray-700 pb-4 mb-6">
            <button 
              onClick={() => setActiveTab('upcoming')}
              className={`text-xl font-bold transition ${activeTab === 'upcoming' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Upcoming Events ({clubEvents.upcoming.length})
            </button>
            <button 
              onClick={() => setActiveTab('past')}
              className={`text-xl font-bold transition ${activeTab === 'past' ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Past Events ({clubEvents.past.length})
            </button>
          </div>

          {displayEvents.length === 0 ? (
            <p className="text-gray-500 italic p-4 bg-gray-900 rounded border border-gray-700 text-center">
              No {activeTab} events found for this organizer.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayEvents.map(event => (
                <div key={event._id} className="bg-gray-900 p-6 rounded-lg border border-gray-700 hover:border-blue-500 transition shadow flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-white truncate pr-2">{event.name}</h3>
                      <span className={`px-2 py-1 text-xs font-bold rounded ${event.type === 'Normal' ? 'bg-blue-900 text-blue-200' : 'bg-purple-900 text-purple-200'}`}>
                        {event.type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 mb-4 line-clamp-2">{event.description}</p>
                    <p className="text-sm text-gray-300 font-medium mb-4">
                      📅 {new Date(event.eventStartDate).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => navigate(`/events/${event._id}`)}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded font-bold transition"
                  >
                    View Event Details
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default OrganizerDetails;