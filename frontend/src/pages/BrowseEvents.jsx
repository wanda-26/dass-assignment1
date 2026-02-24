import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const BrowseEvents = () => {
  const [events, setEvents] = useState([]);
  const [followedClubs, setFollowedClubs] = useState([]);
  
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [eligibility, setEligibility] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFollowedOnly, setShowFollowedOnly] = useState(false);
  const [userInterests, setUserInterests] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        
        const eventsRes = await API.get('/events');
        setEvents(eventsRes.data);

        
        const profileRes = await API.get('/auth/profile');
        setFollowedClubs(profileRes.data.following?.map(c => c._id || c) || []);
        setUserInterests(profileRes.data.interests || []);
      } catch (error) {
        console.error("Failed to fetch data", error);
      }
    };
    fetchData();
  }, []);

  
  const filteredEvents = events.filter((event) => {
    
    const orgName = event.organizer?.firstName || '';
    const matchesSearch = 
      event.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      orgName.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesType = filterType === 'All' || event.type === filterType;
    const matchesEligibility = eligibility === 'All' || event.eligibility === eligibility;
    
    
    let matchesDate = true;
    const eventDate = new Date(event.eventStartDate);
    if (startDate) matchesDate = matchesDate && eventDate >= new Date(startDate);
    if (endDate) matchesDate = matchesDate && eventDate <= new Date(endDate);
    
    
    const matchesFollowed = !showFollowedOnly || followedClubs.includes(event.organizer?._id);

    return matchesSearch && matchesType && matchesEligibility && matchesDate && matchesFollowed;
  });
  
  
  const recommendedEvents = [...filteredEvents].sort((a, b) => {
    
    const aMatches = a.tags?.filter(tag => userInterests.includes(tag)).length || 0;
    const bMatches = b.tags?.filter(tag => userInterests.includes(tag)).length || 0;
    
    
    return bMatches - aMatches; 
  });
 const trendingEvents = [...events]
    .sort((a, b) => (b.participants?.length || 0) - (a.participants?.length || 0)) 
    .slice(0, 5);
  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-blue-400">Browse Events</h1>

        {}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-4 text-orange-400 flex items-center gap-2">
            🔥 Trending (Top 5 / 24h)
          </h2>
          <div className="flex overflow-x-auto gap-6 pb-4 snap-x">
            {trendingEvents.length === 0 ? (
              <p className="text-gray-500">No trending events available right now.</p>
            ) : (
              trendingEvents.map(event => (
                <div key={`trend-${event._id}`} onClick={() => navigate(`/events/${event._id}`)} className="min-w-[300px] bg-gradient-to-br from-gray-800 to-gray-900 p-5 rounded-lg border border-orange-900/50 shadow-lg cursor-pointer hover:border-orange-500 transition snap-center flex-shrink-0">
                  <h3 className="text-xl font-bold text-white mb-1 truncate">{event.name}</h3>
                  <p className="text-sm text-orange-300 mb-2">{event.organizer?.firstName || 'Club'}</p>
                  <span className="text-xs bg-orange-900/50 text-orange-200 px-2 py-1 rounded uppercase">{event.type}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {}
        <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Search by event or organizer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-gray-700 text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="bg-gray-700 text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="All">All Types</option>
              <option value="Normal">Normal Events</option>
              <option value="Merchandise">Merchandise</option>
            </select>

            <select value={eligibility} onChange={(e) => setEligibility(e.target.value)} className="bg-gray-700 text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="All">Any Eligibility</option>
              <option value="IIIT">IIIT Only</option>
              <option value="Non-IIIT">Non-IIIT Allowed</option>
            </select>

            <div className="flex gap-2 items-center bg-gray-700 px-2 rounded focus-within:ring-2 focus-within:ring-blue-500">
              <span className="text-sm text-gray-400">From</span>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-transparent text-white text-sm outline-none w-full" />
            </div>

            <div className="flex gap-2 items-center bg-gray-700 px-2 rounded focus-within:ring-2 focus-within:ring-blue-500">
              <span className="text-sm text-gray-400">To</span>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-transparent text-white text-sm outline-none w-full" />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-gray-700">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-300 hover:text-white transition">
              <input 
                type="checkbox" 
                checked={showFollowedOnly} 
                onChange={(e) => setShowFollowedOnly(e.target.checked)} 
                className="w-4 h-4 accent-blue-500"
              />
              Show Events from Followed Clubs Only
            </label>
          </div>
        </div>

        {}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendedEvents.map((event) => (
            <div key={event._id} className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700 hover:border-blue-500 transition duration-300 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-2xl font-bold truncate pr-2">{event.name}</h3>
                  <span className={`px-2 py-1 text-xs font-bold rounded whitespace-nowrap ${event.type === 'Normal' ? 'bg-blue-900 text-blue-200' : 'bg-purple-900 text-purple-200'}`}>
                    {event.type}
                  </span>
                </div>
                
                <p className="text-sm text-gray-400 mb-4 font-medium">By: {event.organizer?.firstName || 'Club'}</p>
                <p className="text-gray-300 mb-4 line-clamp-2 text-sm">{event.description}</p>
                
                <div className="flex flex-wrap gap-2 text-xs font-medium mb-6">
                  <span className="bg-gray-700 px-2 py-1 rounded text-gray-300">📅 {event.eventStartDate ? new Date(event.eventStartDate).toLocaleDateString() : 'TBA'}</span>
                  <span className="bg-gray-700 px-2 py-1 rounded text-gray-300">👥 {event.eligibility || 'All'}</span>
                </div>
              </div>

              <button 
                onClick={() => navigate(`/events/${event._id}`)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-bold transition shadow"
              >
                View Details
              </button>
            </div>
          ))}
          
          {recommendedEvents.length === 0 && (
            <div className="col-span-full bg-gray-800 p-10 rounded-lg border border-gray-700 text-center text-gray-400 text-lg">
              No events match your search criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BrowseEvents;