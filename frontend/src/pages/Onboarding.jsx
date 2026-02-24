import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const AVAILABLE_INTERESTS = [
  'Technical', 'Cultural', 'Sports', 'Art', 'Music', 
  'Coding', 'Gaming', 'Literature', 'Dance', 'Photography'
];

const Onboarding = () => {
  const navigate = useNavigate();
  const [clubs, setClubs] = useState([]);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [selectedClubs, setSelectedClubs] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    
    const fetchClubs = async () => {
      try {
        const { data } = await API.get('/auth/clubs');
        setClubs(data);
      } catch (error) {
        console.error("Failed to fetch clubs", error);
      }
    };
    fetchClubs();
  }, []);

  const toggleInterest = (interest) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const toggleClub = (clubId) => {
    if (selectedClubs.includes(clubId)) {
      setSelectedClubs(selectedClubs.filter(id => id !== clubId));
    } else {
      setSelectedClubs([...selectedClubs, clubId]);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      
      await API.put('/auth/profile', { interests: selectedInterests });

      
      
      if (selectedClubs.length > 0) {
        await Promise.all(selectedClubs.map(clubId => 
          API.post(`/auth/clubs/${clubId}/follow`)
        ));
      }

      
      navigate('/dashboard');
    } catch (error) {
      console.error("Error saving preferences", error);
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    navigate('/dashboard');
  };

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="max-w-3xl w-full bg-gray-800 p-8 rounded-lg shadow-2xl border border-gray-700">
        
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-blue-400 mb-2">Welcome to Felicity EMS! 🎉</h1>
          <p className="text-gray-400">Let's customize your experience. You can always change this later in your Profile.</p>
        </div>

        {}
        <div className="mb-10">
          <h2 className="text-xl font-bold mb-4 text-white">1. Select your Areas of Interest</h2>
          <div className="flex flex-wrap gap-3">
            {AVAILABLE_INTERESTS.map(interest => (
              <button
                key={interest}
                onClick={() => toggleInterest(interest)}
                className={`px-4 py-2 rounded-full font-bold text-sm transition ${
                  selectedInterests.includes(interest)
                    ? 'bg-blue-600 text-white border border-blue-500 shadow-[0_0_10px_rgba(37,99,235,0.5)]'
                    : 'bg-gray-700 text-gray-300 border border-gray-600 hover:bg-gray-600'
                }`}
              >
                {interest}
              </button>
            ))}
          </div>
        </div>

        {}
        <div className="mb-10">
          <h2 className="text-xl font-bold mb-4 text-white">2. Follow Clubs & Organizers</h2>
          {clubs.length === 0 ? (
            <p className="text-gray-500 italic">No clubs available to follow right now.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {clubs.map(club => (
                <div 
                  key={club._id} 
                  onClick={() => toggleClub(club._id)}
                  className={`p-4 rounded-lg border cursor-pointer transition flex justify-between items-center ${
                    selectedClubs.includes(club._id)
                      ? 'bg-purple-900/50 border-purple-500'
                      : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                  }`}
                >
                  <div>
                    <h3 className="font-bold">{club.firstName} {club.lastName}</h3>
                    <span className="text-xs text-gray-400 uppercase">{club.category}</span>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selectedClubs.includes(club._id) ? 'border-purple-400 bg-purple-500' : 'border-gray-500'}`}>
                    {selectedClubs.includes(club._id) && <span className="text-white text-xs">✓</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {}
        <div className="flex justify-between items-center pt-6 border-t border-gray-700">
          <button 
            onClick={handleSkip}
            className="text-gray-400 hover:text-white font-medium transition"
          >
            Skip for now
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded font-bold shadow-lg transition disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save & Continue'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Onboarding;