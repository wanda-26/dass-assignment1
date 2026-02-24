import { useEffect, useState } from 'react';
import API from '../api';

const AdminResetRequests = () => {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await API.get('/auth/reset-requests');
      setRequests(data);
    } catch (error) {
      console.error("Failed to fetch requests");
    }
  };

  const handleAction = async (userId, action) => {
    const comment = prompt(`Enter comments for ${action}:`);
    if (comment === null) return; 

    try {
      const { data } = await API.put('/auth/reset-handle', {
        userId,
        action,
        adminComments: comment
      });

      if (action === 'Approved' && data.tempPassword) {
        alert(`✅ Request Approved!\n\nNew Temporary Password: ${data.tempPassword}\n\nPlease copy and send this to the organizer.`);
      } else {
        alert("Request Rejected.");
      }

      
      fetchRequests();
    } catch (error) {
      alert("Failed to process request");
    }
  };

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <h1 className="text-3xl font-bold mb-6 text-blue-400">Password Reset Requests</h1>
      
      {requests.length === 0 ? (
        <div className="bg-gray-800 p-8 rounded border border-gray-700 text-center text-gray-400">
          No pending password reset requests.
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((req) => (
            <div key={req.requestId} className="bg-gray-800 p-6 rounded-lg border border-gray-700 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-white">{req.organizerName}</h2>
                <p className="text-sm text-gray-400">{req.email}</p>
                <div className="mt-2 bg-gray-900 p-3 rounded border border-gray-600">
                  <span className="text-xs text-orange-400 uppercase font-bold">Reason:</span>
                  <p className="text-gray-300">{req.reason}</p>
                </div>
                <p className="text-xs text-gray-500 mt-2">Requested: {new Date(req.date).toLocaleString()}</p>
              </div>
              
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => handleAction(req.userId, 'Approved')}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded font-bold transition"
                >
                  Approve
                </button>
                <button 
                  onClick={() => handleAction(req.userId, 'Rejected')}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded font-bold transition"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminResetRequests;