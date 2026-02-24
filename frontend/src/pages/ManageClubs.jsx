import { useState, useEffect } from 'react';
import API from '../api';

const ManageClubs = () => {
  const [organizers, setOrganizers] = useState([]);
  
  
  const [formData, setFormData] = useState({
    organizerName: '', 
    category: 'Technical' 
  });
  const [message, setMessage] = useState('');

  const fetchOrganizers = async () => {
    try {
      const { data } = await API.get('/auth/organizers');
      setOrganizers(data);
    } catch (error) {
      console.error("Failed to fetch organizers", error);
    }
  };

  useEffect(() => {
    fetchOrganizers();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateOrganizer = async (e) => {
    e.preventDefault();
    try {
      
      const { data } = await API.post('/auth/create-organizer', formData);
      
      
      setMessage(`Success! System Generated Credentials:\nEmail: ${data.credentials.email}\nPassword: ${data.credentials.password}`);
      
      setFormData({ organizerName: '', category: 'Technical' }); 
      fetchOrganizers(); 
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to create organizer');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("⚠️ WARNING: This will delete the Club, ALL their events, and ALL issued tickets. This cannot be undone. Are you sure?")) return;
    
    try {
      await API.delete(`/auth/organizers/${id}`);
      setMessage('Organizer deleted successfully');
      fetchOrganizers(); 
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete organizer");
    }
  };

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {}
        <div className="bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-700 h-fit">
          <h2 className="text-3xl font-bold mb-6 text-blue-400">Create New Club</h2>
          <p className="text-gray-400 text-sm mb-6">Enter the club details below. The system will auto-generate a login email (@felicity.iiit.ac.in) and a secure password.</p>
          
          {message && (
            <div className={`mb-6 p-4 rounded text-center font-bold whitespace-pre-wrap border ${message.includes('Success') ? 'bg-green-900 border-green-500 text-green-200' : 'bg-red-900 border-red-500 text-red-200'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleCreateOrganizer} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Club Name</label>
              <input 
                type="text" 
                name="organizerName" 
                value={formData.organizerName} 
                onChange={handleChange} 
                required 
                placeholder="e.g. Dance Crew"
                className="w-full bg-gray-700 text-white px-4 py-2 rounded outline-none focus:ring-2 focus:ring-blue-500" 
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Club Category</label>
              <select 
                name="category" 
                value={formData.category} 
                onChange={handleChange} 
                className="w-full bg-gray-700 text-white px-4 py-2 rounded outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Technical">Technical</option>
                <option value="Cultural">Cultural</option>
                <option value="Sports">Sports</option>
                <option value="Fest Team">Fest Team</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded mt-4 transition shadow">
              Auto-Generate Account
            </button>
          </form>
        </div>

        {}
        <div>
          <h2 className="text-3xl font-bold mb-6 text-blue-400">Existing Clubs ({organizers.length})</h2>
          {organizers.length === 0 ? (
            <p className="text-gray-500 italic">No organizers found.</p>
          ) : (
            <div className="space-y-4">
              {organizers.map((org) => (
                <div key={org._id} className="bg-gray-800 p-4 rounded-lg border border-gray-700 flex justify-between items-center hover:border-blue-500 transition">
                  <div>
                    <h3 className="font-bold text-lg">
                      {org.organizerFields?.organizerName || org.firstName}
                    </h3>
                    <p className="text-sm text-gray-400">{org.email}</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
  <span className="bg-purple-900 text-purple-200 text-xs font-bold px-3 py-1 rounded-full uppercase">
    {org.category || 'Club'}
  </span>

  {}
  <button 
    onClick={async () => {
      try {
        await API.put(`/auth/organizers/${org._id}/status`);
        fetchOrganizers(); 
      } catch (e) { alert("Failed to update status"); }
    }}
    className={`px-3 py-1 rounded text-xs font-bold transition border ${
      org.isActive !== false 
        ? 'text-yellow-400 border-yellow-600 hover:bg-yellow-900/50' 
        : 'text-green-400 border-green-600 hover:bg-green-900/50'
    }`}
  >
    {org.isActive !== false ? 'Disable' : 'Enable'}
  </button>

  {}
  <button 
    onClick={() => handleDelete(org._id)}
    className="text-red-400 hover:text-white bg-red-900/20 hover:bg-red-600 border border-red-900 px-3 py-1 rounded text-xs font-bold transition"
  >
    Delete
  </button>
</div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ManageClubs;