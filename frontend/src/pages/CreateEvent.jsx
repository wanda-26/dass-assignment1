import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const AVAILABLE_TAGS = [
  'Technical', 'Cultural', 'Sports', 'Art', 'Music', 
  'Coding', 'Gaming', 'Literature', 'Dance', 'Photography'
];

const CreateEvent = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'Normal', 
    eligibility: 'All',
    registrationLimit: 0,
    registrationFee: 0,
    eventStartDate: '',
    eventEndDate: '',
    registrationDeadline: '',
    tags: []
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  
  const toggleTag = (tag) => {
    if (formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
    } else {
      setFormData({ ...formData, tags: [...formData.tags, tag] });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/events', formData);
      alert('Event Created Successfully!');
      navigate('/ongoing-events'); 
    } catch (error) {
      alert('Failed to create event: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-blue-400">Create New Event</h1>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 bg-gray-800 p-8 rounded-lg shadow-xl border border-gray-700 text-white">
        
        {}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300">Event Name</label>
          <input name="name" onChange={handleChange} required className="w-full p-3 bg-gray-700 border border-gray-600 rounded outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300">Description</label>
          <textarea name="description" onChange={handleChange} required className="w-full p-3 bg-gray-700 border border-gray-600 rounded outline-none focus:ring-2 focus:ring-blue-500" rows="4" />
        </div>

        {}
        <div>
          <label className="block text-sm font-medium mb-3 text-gray-300">Event Tags (Used to recommend to Participants)</label>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_TAGS.map(tag => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition ${
                  formData.tags.includes(tag)
                    ? 'bg-blue-600 text-white border border-blue-500 shadow-[0_0_10px_rgba(37,99,235,0.5)]'
                    : 'bg-gray-700 text-gray-400 border border-gray-600 hover:bg-gray-600'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-300">Event Type</label>
            <select name="type" value={formData.type} onChange={handleChange} className="w-full p-3 bg-gray-700 border border-gray-600 rounded outline-none focus:ring-2 focus:ring-blue-500">
              <option value="Normal">Normal (Workshop/Talk/Competition)</option>
              <option value="Merchandise">Merchandise Sale</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-300">Eligibility</label>
            <select name="eligibility" value={formData.eligibility} onChange={handleChange} className="w-full p-3 bg-gray-700 border border-gray-600 rounded outline-none focus:ring-2 focus:ring-blue-500">
              <option value="All">All Participants</option>
              <option value="IIIT">IIIT Only</option>
              <option value="Non-IIIT">Non-IIIT Only</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-300">Registration Limit (0 = Unlimited)</label>
            <input type="number" name="registrationLimit" value={formData.registrationLimit} onChange={handleChange} min="0" className="w-full p-3 bg-gray-700 border border-gray-600 rounded outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-300">Registration Fee (₹)</label>
            <input type="number" name="registrationFee" value={formData.registrationFee} onChange={handleChange} min="0" className="w-full p-3 bg-gray-700 border border-gray-600 rounded outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        {}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-700 pt-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-300">Start Date</label>
            <input type="date" name="eventStartDate" onChange={handleChange} required className="w-full p-3 bg-gray-700 border border-gray-600 rounded outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-300">End Date</label>
            <input type="date" name="eventEndDate" onChange={handleChange} required className="w-full p-3 bg-gray-700 border border-gray-600 rounded outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-300">Registration Deadline</label>
            <input type="date" name="registrationDeadline" onChange={handleChange} required className="w-full p-3 bg-gray-700 border border-gray-600 rounded outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
        </div>

        <button type="submit" className="mt-6 w-full bg-blue-600 text-white py-4 rounded font-bold text-lg hover:bg-blue-700 transition shadow-lg">
          Publish Event
        </button>
      </form>
    </div>
  );
};

export default CreateEvent;