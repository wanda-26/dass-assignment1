import { useState, useEffect } from 'react';
import API from '../api';

const AVAILABLE_INTERESTS = [
  'Technical', 'Cultural', 'Sports', 'Art', 'Music', 
  'Coding', 'Gaming', 'Literature', 'Dance', 'Photography'
];

const Profile = () => {
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' });
  
  const [user, setUser] = useState({
    firstName: '',
    lastName: '',
    email: 'Loading...',
    contactNumber: '',
    college: '',
    role: 'Participant',
    interests: [],
    passwordResetRequests: [], 
    organizerFields: {
      organizerName: '',
      category: 'Other',
      description: '',
      discordWebhook: ''
    }
  });
  
  const [message, setMessage] = useState('');
  const [followedClubs, setFollowedClubs] = useState([]);
  const [loading, setLoading] = useState(true);

  
  const [resetReason, setResetReason] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await API.get('/auth/profile'); 
        setUser({
          ...data, 
          interests: Array.isArray(data.interests) ? data.interests : [],
          organizerFields: data.organizerFields || {
            organizerName: '',
            category: data.category || 'Other',
            description: '',
            discordWebhook: ''
          }
        });
        setFollowedClubs(data.following || []); 
      } catch (error) {
        console.error("Failed to fetch profile", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => setUser({ ...user, [e.target.name]: e.target.value });
  
  const handleOrganizerChange = (e) => {
    setUser({
      ...user,
      organizerFields: {
        ...user.organizerFields,
        [e.target.name]: e.target.value
      }
    });
  };

  const toggleInterest = (interest) => {
    if (user.interests.includes(interest)) {
      setUser({ ...user, interests: user.interests.filter(i => i !== interest) });
    } else {
      setUser({ ...user, interests: [...user.interests, interest] });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await API.put('/auth/profile', user);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to update profile');
    }
  };

  
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await API.put('/auth/change-password', passwords);
      alert('Password Changed Successfully!');
      setPasswords({ oldPassword: '', newPassword: '' }); 
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to change password');
    }
  };

  
  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (!resetReason) return alert("Please provide a reason.");
    try {
      await API.post('/auth/request-reset', { reason: resetReason });
      alert('Reset Request Sent to Admin!');
      setResetReason('');
      
      const { data } = await API.get('/auth/profile');
      setUser(prev => ({ ...prev, passwordResetRequests: data.passwordResetRequests }));
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send request');
    }
  };

  const handleUnfollow = async (clubId) => {
    try {
      await API.post(`/auth/clubs/${clubId}/follow`);
      setFollowedClubs(followedClubs.filter(club => club._id !== clubId));
    } catch (error) {
      console.error("Failed to unfollow club", error);
    }
  };

  
  const pendingRequest = user.passwordResetRequests?.find(r => r.status === 'Pending');

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {}
        <div className="bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-700">
          <h1 className="text-3xl font-bold mb-6 text-blue-400">
            {user.role === 'Organizer' ? 'Organizer Profile' : 'My Profile'}
          </h1>
          
          {message && (
            <div className={`mb-6 p-3 rounded text-center font-bold ${message.includes('success') ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-6">
            <div className="bg-gray-900 p-4 rounded border border-gray-700">
              <label className="block text-gray-400 text-sm mb-2">Login Email Address (Non-editable)</label>
              <input type="email" value={user.email} disabled className="w-full bg-gray-700 text-gray-500 px-4 py-2 rounded cursor-not-allowed" />
            </div>

            {}
            {user.role === 'Organizer' ? (
              <div className="space-y-6 border-t border-gray-700 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Organizer / Club Name</label>
                    <input type="text" name="organizerName" value={user.organizerFields.organizerName} onChange={handleOrganizerChange} className="w-full bg-gray-700 text-white px-4 py-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Category</label>
                    <select name="category" value={user.organizerFields.category} onChange={handleOrganizerChange} className="w-full bg-gray-700 text-white px-4 py-2 rounded focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="Technical">Technical</option>
                      <option value="Cultural">Cultural</option>
                      <option value="Sports">Sports</option>
                      <option value="Fest Team">Fest Team</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea name="description" value={user.organizerFields.description} onChange={handleOrganizerChange} rows="3" className="w-full bg-gray-700 text-white px-4 py-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
                </div>
                <div>
                   <label className="block text-sm font-medium mb-2 text-purple-400">Discord Webhook URL</label>
                   <input type="text" name="discordWebhook" value={user.organizerFields.discordWebhook} onChange={handleOrganizerChange} className="w-full bg-gray-900 border border-purple-500/50 text-white px-4 py-2 rounded focus:ring-2 focus:ring-purple-500 outline-none" />
                </div>
              </div>
            ) : (
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">First Name</label>
                    <input type="text" name="firstName" value={user.firstName} onChange={handleChange} className="w-full bg-gray-700 text-white px-4 py-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Last Name</label>
                    <input type="text" name="lastName" value={user.lastName} onChange={handleChange} className="w-full bg-gray-700 text-white px-4 py-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">College</label>
                    <input type="text" name="college" value={user.college} onChange={handleChange} className="w-full bg-gray-700 text-white px-4 py-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-3">Interests</label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_INTERESTS.map(interest => (
                      <button key={interest} type="button" onClick={() => toggleInterest(interest)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition ${user.interests.includes(interest) ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400'}`}>
                        {interest}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-gray-700 flex justify-end">
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded transition shadow-lg">Save Profile</button>
            </div>
          </form>
        </div>

        {}
        <div className="bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-700 mt-8">
          <h3 className="text-2xl font-bold mb-6 text-white">Security Settings</h3>
          
          {user.role === 'Participant' ? (
            <form onSubmit={handlePasswordChange} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-400">Current Password</label>
                <input type="password" value={passwords.oldPassword} onChange={(e) => setPasswords({...passwords, oldPassword: e.target.value})} className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-white" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-400">New Password</label>
                <input type="password" value={passwords.newPassword} onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})} className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-white" required />
              </div>
              <button type="submit" className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded transition">Update Password</button>
            </form>
          ) : (
            
            <div>
              {pendingRequest ? (
                <div className="bg-yellow-900/30 border border-yellow-600 p-4 rounded text-center">
                  <p className="text-yellow-400 font-bold mb-1">⚠️ Reset Request Pending</p>
                  <p className="text-gray-400 text-sm">You requested a password reset on {new Date(pendingRequest.requestDate).toLocaleDateString()}. Please wait for Admin approval.</p>
                </div>
              ) : (
                <form onSubmit={handleRequestReset} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-400">Request Password Reset from Admin</label>
                    <textarea 
                      value={resetReason}
                      onChange={(e) => setResetReason(e.target.value)}
                      placeholder="Reason for reset (e.g., Forgot password, Security concern)..."
                      className="w-full bg-gray-900 border border-gray-600 rounded p-3 text-white focus:border-blue-500 outline-none"
                      rows="2"
                    ></textarea>
                  </div>
                  <button type="submit" className="bg-orange-700 hover:bg-orange-600 text-white font-bold py-2 px-6 rounded transition">
                    Submit Request
                  </button>
                </form>
              )}

              {}
              {user.passwordResetRequests?.length > 0 && (
                <div className="mt-8">
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-3">Request History</h4>
                  <div className="overflow-hidden rounded border border-gray-700">
                    <table className="w-full text-left text-sm text-gray-300">
                      <thead className="bg-gray-900 text-gray-400">
                        <tr>
                          <th className="p-3">Date</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Admin Comment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-700">
                        {user.passwordResetRequests.map((req, idx) => (
                          <tr key={idx} className="bg-gray-800">
                            <td className="p-3">{new Date(req.requestDate).toLocaleDateString()}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                req.status === 'Approved' ? 'bg-green-900 text-green-200' : 
                                req.status === 'Rejected' ? 'bg-red-900 text-red-200' : 'bg-yellow-900 text-yellow-200'
                              }`}>
                                {req.status}
                              </span>
                            </td>
                            <td className="p-3 italic text-gray-500">{req.adminComments || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {}
        {user.role === 'Participant' && followedClubs.length > 0 && (
          <div className="bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-700">
            <h3 className="text-2xl font-bold mb-6 text-blue-400">Followed Clubs</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {followedClubs.map(club => (
                <div key={club._id} className="bg-gray-900 p-4 rounded-lg flex justify-between items-center border border-gray-700 shadow-sm">
                  <div>
                    <h4 className="font-bold text-white text-lg">{club.firstName} {club.lastName}</h4>
                    <span className="text-xs text-purple-400 font-bold uppercase tracking-wider">{club.category}</span>
                  </div>
                  <button onClick={() => handleUnfollow(club._id)} className="bg-red-900/50 hover:bg-red-600 border border-red-500/50 hover:border-red-500 text-red-200 hover:text-white text-sm px-4 py-2 rounded font-bold transition">Unfollow</button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Profile;