import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api';

const OrganizerEventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data } = await API.get(`/events/${id}`);
        setEvent(data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch event", error);
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  if (loading) return <div className="p-8 text-white text-center">Loading event data...</div>;
  if (!event) return <div className="p-8 text-red-500 text-center">Event not found.</div>;

  
  const participantCount = event.participants?.length || 0;
  
  let revenueDisplay = "₹0";
  if (event.type === 'Normal') {
    revenueDisplay = `₹${participantCount * (event.registrationFee || 0)}`;
  } else {
    revenueDisplay = "N/A (Merch)"; 
  }

  
  const capacityText = event.registrationLimit === 0 
    ? `${participantCount} / ∞` 
    : `${participantCount} / ${event.registrationLimit}`;

  
  const filteredParticipants = (event.participants || []).filter(p => {
    const searchString = `${p.firstName} ${p.lastName} ${p.email} ${p.college}`.toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  
  const exportToCSV = () => {
    if (!event.participants || event.participants.length === 0) {
      alert("No participants to export.");
      return;
    }

    const headers = ["First Name", "Last Name", "Email", "Phone", "College", "Type"];
    const rows = event.participants.map(p => [
      p.firstName || '',
      p.lastName || '',
      p.email || '',
      p.contactNumber || '',
      p.college || '',
      p.participantType || ''
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.map(field => `"${field}"`).join(",")) 
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${event.name.replace(/\s+/g, '_')}_Participants.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {}
        <div className="flex justify-between items-center">
          <button onClick={() => navigate('/organizer-dashboard')} className="text-gray-400 hover:text-white transition">
            ← Back to Dashboard
          </button>
          
          <button 
            onClick={() => navigate(`/organizer/events/${id}/edit`)}
            className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-2 rounded font-bold transition shadow-lg"
          >
            ✎ Edit Event Details
          </button>
        </div>

        {}
        <div className="bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-700 flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <h1 className="text-3xl font-bold text-white">{event.name}</h1>
              <span className={`px-3 py-1 text-xs font-bold rounded uppercase tracking-wide ${event.status === 'Published' ? 'bg-green-900 text-green-200' : 'bg-blue-900 text-blue-200'}`}>
                {event.status}
              </span>
              <span className="px-3 py-1 bg-purple-900 text-purple-200 text-xs font-bold rounded uppercase tracking-wide">
                {event.type}
              </span>
            </div>
            
            <p className="text-gray-400 text-sm mb-4">
              📅 {new Date(event.eventStartDate).toLocaleString()} - {new Date(event.eventEndDate).toLocaleString()}
            </p>

            <div className="flex gap-6 text-sm text-gray-300">
              <p>🎓 Eligibility: <span className="font-bold text-white">{event.eligibility}</span></p>
              <p>💰 Fee: <span className="font-bold text-white">{event.registrationFee === 0 ? 'Free' : `₹${event.registrationFee}`}</span></p>
            </div>
          </div>
          
          {}
          <div className="flex gap-4">
            <div className="bg-gray-900 p-4 rounded border border-gray-700 min-w-[140px] text-center">
              <p className="text-xs text-gray-500 uppercase font-bold mb-1">Registrations</p>
              <p className="text-2xl font-bold text-purple-400">{capacityText}</p>
            </div>
            <div className="bg-gray-900 p-4 rounded border border-gray-700 min-w-[140px] text-center">
              <p className="text-xs text-gray-500 uppercase font-bold mb-1">Total Revenue</p>
              <p className="text-2xl font-bold text-green-400">{revenueDisplay}</p>
            </div>
            <div className="bg-gray-900 p-4 rounded border border-gray-700 min-w-[140px] text-center">
              <p className="text-xs text-gray-500 uppercase font-bold mb-1">Attendance</p>
              <p className="text-2xl font-bold text-blue-400">0 / {participantCount}</p>
            </div>
          </div>
        </div>

        {}
        <div className="bg-gray-800 p-8 rounded-lg shadow-lg border border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-white">Participant Roster</h2>
            
            <div className="flex w-full md:w-auto gap-4">
              <input 
                type="text" 
                placeholder="Search name, email, college..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 bg-gray-900 border border-gray-600 text-white px-4 py-2 rounded outline-none focus:border-blue-500"
              />
              <button 
                onClick={exportToCSV}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded font-bold transition whitespace-nowrap"
              >
                📥 Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded border border-gray-700">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-900 border-b border-gray-700 text-gray-400 text-sm uppercase tracking-wider">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">College</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Contact</th>
                </tr>
              </thead>
              <tbody>
                {filteredParticipants.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-gray-500 italic">No participants match your search.</td>
                  </tr>
                ) : (
                  filteredParticipants.map((p, index) => (
                    <tr key={p._id || index} className="border-b border-gray-700 hover:bg-gray-700/50 transition">
                      <td className="p-4 font-bold text-white">{p.firstName} {p.lastName}</td>
                      <td className="p-4 text-gray-300">{p.email}</td>
                      <td className="p-4 text-gray-300">{p.college || '-'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${p.participantType === 'IIIT' ? 'bg-blue-900 text-blue-200' : 'bg-orange-900 text-orange-200'}`}>
                          {p.participantType || 'Unknown'}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-gray-400 text-sm">Registered</span>
                      </td>
                      <td className="p-4 text-center text-gray-300">{p.contactNumber || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default OrganizerEventDetails;