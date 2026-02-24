import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api';

import { generateGoogleCalendarLink, downloadICSFile } from '../utils/calendarUtils';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  
  
  const [showModal, setShowModal] = useState(false);
  const [customFormResponses, setCustomFormResponses] = useState({});
  const [selectedMerch, setSelectedMerch] = useState({ itemId: '', quantity: 1 });
  const [registering, setRegistering] = useState(false);

  const role = localStorage.getItem('role');

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data } = await API.get(`/events/${id}`);
        setEvent(data);
        setLoading(false);
      } catch (error) {
        alert('Error fetching event details');
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleCustomFormChange = (e, fieldLabel) => {
    setCustomFormResponses({ ...customFormResponses, [fieldLabel]: e.target.value });
  };

  const submitRegistration = async (e) => {
    if (e) e.preventDefault();
    setRegistering(true);
    
    try {
      const payload = { 
        formResponses: Object.entries(customFormResponses).map(([label, value]) => ({ label, value }))
      };
      
      if (event.type === 'Merchandise') {
         payload.itemId = selectedMerch.itemId;
         payload.quantity = selectedMerch.quantity;
      }

      await API.post(`/events/${id}/register`, payload);
      alert('Registration Successful! Your ticket has been generated.');
      navigate('/dashboard');
    } catch (error) {
      alert(error.response?.data?.message || error.message || 'Registration Failed');
      setShowModal(false);
    } finally {
      setRegistering(false);
    }
  };

 
  if (!event) return <div className="p-8 text-center text-red-500">Event not found.</div>;

  const isDeadlinePassed = new Date(event.registrationDeadline) < new Date();
  const isFull = event.registrationLimit > 0 && (event.participants?.length || 0) >= event.registrationLimit;
  const isClosed = event.status === 'Closed';

  const token = localStorage.getItem('token');
  let currentUserId = null;
  if (token) {
    try {
      currentUserId = JSON.parse(atob(token.split('.')[1])).id;
    } catch (e) {
      console.error("Could not decode token");
    }
  }
  
  const isRegistered = event.participants?.some(p => 
    (typeof p === 'string' ? p : p._id) === currentUserId
  );

  return (
    <div className="p-8 max-w-4xl mx-auto text-white">
      <button onClick={() => navigate('/browse-events')} className="text-blue-400 mb-6 hover:text-blue-300">
        &larr; Back to Browse
      </button>
      
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl border border-gray-700 relative">
        <div className="flex justify-between items-start mb-2">
          <h1 className="text-4xl font-bold">{event.name}</h1>
          <span className={`px-4 py-1 rounded-full text-sm font-bold ${event.type === 'Normal' ? 'bg-blue-900 text-blue-200' : 'bg-purple-900 text-purple-200'}`}>
            {event.type}
          </span>
        </div>
        
        <p className="text-lg text-blue-400 font-medium mb-6">
          Organized by: {event.organizer?.firstName || 'Club'} {event.organizer?.lastName || ''}
        </p>

        <p className="text-gray-300 text-lg mb-8 leading-relaxed whitespace-pre-wrap">{event.description}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 bg-gray-900 p-6 rounded-lg border border-gray-700">
          <div>
            <p className="text-gray-400 text-sm">Event Starts</p>
            <p className="font-semibold text-lg">{new Date(event.eventStartDate).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Registration Deadline</p>
            <p className={`font-semibold text-lg ${isDeadlinePassed ? 'text-red-400' : 'text-green-400'}`}>
              {new Date(event.registrationDeadline).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Capacity</p>
            <p className={`font-semibold text-lg ${isFull ? 'text-red-400' : 'text-white'}`}>
              {event.registrationLimit === 0 ? 'Unlimited' : `${event.participants?.length || 0} / ${event.registrationLimit}`}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Eligibility</p>
            <p className="font-semibold text-lg">{event.eligibility}</p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Registration Fee</p>
            <p className="font-semibold text-lg">{event.registrationFee === 0 ? 'Free' : `₹${event.registrationFee}`}</p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Status</p>
            <p className={`font-semibold text-lg ${event.status === 'Ongoing' ? 'text-green-400' : 'text-blue-400'}`}>
              {event.status}
            </p>
          </div>
        </div>

       {}
        <div className="mt-8">
          {role === 'Participant' ? (
            isRegistered ? (
              <div className="space-y-4">
                <button disabled className="bg-green-900/50 text-green-400 border border-green-800 px-6 py-3 rounded w-full font-bold cursor-not-allowed">
                  ✓ Already Registered
                </button>
                
                {}
                <div className="p-4 bg-gray-900 rounded border border-gray-700">
                  <h4 className="text-sm font-bold text-gray-400 uppercase mb-3 text-center">Add to Calendar</h4>
                  <div className="flex gap-3">
                    {}
                    <a 
                      href={generateGoogleCalendarLink(event)} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex-1 bg-blue-800 hover:bg-blue-700 text-white text-center py-2 rounded text-sm font-bold transition flex items-center justify-center gap-2"
                    >
                      📅 Google Cal
                    </a>

                    {}
                    <button 
                      onClick={() => downloadICSFile(event)}
                      className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-center py-2 rounded text-sm font-bold transition flex items-center justify-center gap-2"
                    >
                      📥 Download .ics
                    </button>
                  </div>
                </div>
              </div>
            ) : isClosed ? (
              <button disabled className="bg-gray-700 text-gray-500 px-6 py-3 rounded w-full font-bold cursor-not-allowed">
                Event Closed
              </button>
            ) : isDeadlinePassed ? (
              <button disabled className="bg-gray-700 text-red-400 border border-red-900 px-6 py-3 rounded w-full font-bold cursor-not-allowed">
                Registration Deadline Passed
              </button>
            ) : isFull ? (
              <button disabled className="bg-gray-700 text-yellow-400 border border-yellow-900 px-6 py-3 rounded w-full font-bold cursor-not-allowed">
                Event is Full
              </button>
            ) : (
              <button onClick={() => setShowModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded w-full font-bold shadow-lg transition">
                {event.type === 'Merchandise' ? 'Purchase Item' : 'Register Now'}
              </button>
            )
          ) : (
            <p className="text-center text-gray-400 italic bg-gray-900 p-3 rounded border border-gray-700">
              You are viewing this as an {role}. Only Participants can register for events.
            </p>
          )}
        </div>
      </div>

      {}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 p-8 rounded-xl shadow-2xl max-w-md w-full border border-gray-600 relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white font-bold">✕</button>
            <h2 className="text-2xl font-bold text-white mb-6">Complete Registration</h2>
            
            <form onSubmit={submitRegistration} className="space-y-4">
              {}
              {event.type === 'Merchandise' && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-300">Select Item</label>
                    <select 
                      required 
                      className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white"
                      value={selectedMerch.itemId}
                      onChange={(e) => setSelectedMerch({...selectedMerch, itemId: e.target.value})}
                    >
                      <option value="">-- Choose an Option --</option>
                      {event.merchItems?.map(item => (
                        <option key={item._id} value={item._id} disabled={item.stock <= 0}>
                          {item.itemName} (₹{item.price}) - {item.stock > 0 ? `${item.stock} left` : 'Out of Stock'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-300">Quantity</label>
                    <input 
                      type="number" min="1" required 
                      className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white"
                      value={selectedMerch.quantity}
                      onChange={(e) => setSelectedMerch({...selectedMerch, quantity: parseInt(e.target.value)})}
                    />
                  </div>
                </>
              )}

              {}
              {event.type === 'Normal' && event.formFields?.length > 0 && (
                event.formFields.map((field, index) => (
                  <div key={index}>
                    <label className="block text-sm font-medium mb-2 text-gray-300">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </label>
                    
                    {field.fieldType === 'dropdown' ? (
                      <select 
                        required={field.required}
                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white"
                        onChange={(e) => handleCustomFormChange(e, field.label)}
                      >
                        <option value="">-- Select --</option>
                        {field.options?.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                      </select>
                    ) : (
                      <input 
                        type={field.fieldType === 'number' ? 'number' : 'text'}
                        required={field.required}
                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white"
                        onChange={(e) => handleCustomFormChange(e, field.label)}
                      />
                    )}
                  </div>
                ))
              )}

              {}
              {event.type === 'Normal' && (!event.formFields || event.formFields.length === 0) && (
                <p className="text-gray-400 italic">No additional information is required. Click below to confirm.</p>
              )}

              <button 
                type="submit" 
                disabled={registering}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded font-bold transition shadow-lg mt-6"
              >
                {registering ? 'Processing...' : 'Confirm Registration'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetails;