import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const Clubs = () => {
  const [clubs, setClubs] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        
        const clubsRes = await API.get('/auth/clubs');
        setClubs(clubsRes.data);

        
        const profileRes = await API.get('/auth/profile');
        
        
        setFollowing(profileRes.data.following?.map(club => club._id || club) || []);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleToggleFollow = async (clubId) => {
    try {
      const { data } = await API.post(`/auth/clubs/${clubId}/follow`);
      
      setFollowing(data.following); 
    } catch (error) {
      console.error("Error toggling follow:", error);
    }
  };

  
  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-blue-400">Clubs & Organizers</h1>
        
        {clubs.length === 0 ? (
          <div className="bg-gray-800 p-8 rounded-lg border border-gray-700 text-center">
            <p className="text-gray-400">No clubs or organizers found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clubs.map((club) => {
              const isFollowing = following.includes(club._id);
              
              return (
                <div key={club._id} className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 
                        className="text-2xl font-bold hover:text-blue-400 transition cursor-pointer truncate pr-2"
                        onClick={() => navigate(`/clubs/${club._id}`)} 
                      >
                        {club.firstName} {club.lastName}
                      </h3>
                      <span className="px-2 py-1 bg-purple-900 text-purple-200 text-xs font-bold rounded uppercase tracking-wide whitespace-nowrap">
                        {club.category || 'Other'}
                      </span>
                    </div>
                    
                    <p className="text-gray-400 text-sm mb-6 line-clamp-3">
                      {club.organizerFields?.description || "This club hasn't added a description yet."}
                    </p>
                  </div>
                  
                  {}
                  <div className="flex gap-3 mt-auto">
                    <button 
                      onClick={() => navigate(`/clubs/${club._id}`)}
                      className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded font-bold transition shadow text-sm"
                    >
                      View Profile
                    </button>
                    
                    <button
                      onClick={() => handleToggleFollow(club._id)}
                      className={`flex-1 py-2 rounded font-bold transition shadow text-sm ${
                        isFollowing 
                          ? 'bg-gray-600 hover:bg-red-600 text-gray-200 hover:text-white' 
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      {isFollowing ? 'Unfollow' : 'Follow'}
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Clubs;