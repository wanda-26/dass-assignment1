import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const Dashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Normal');
  const [selectedTicket, setSelectedTicket] = useState(null); 
  const navigate = useNavigate();
  const role = localStorage.getItem('role');

  useEffect(() => {
    
   if (role !== 'Participant') {
     navigate(role === 'Admin' ? '/admin/manage-clubs' : '/organizer-dashboard');
     return;
   }
    const fetchTickets = async () => {
      try {
        const { data } = await API.get('/events/my-tickets');
        setTickets(data);
      } catch (error) {
        console.error("Failed to fetch tickets", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, [navigate, role]);

  const now = new Date();

  
  const upcomingTickets = tickets.filter(t => 
    t.status === 'Confirmed' && 
    t.event && new Date(t.event.eventEndDate) > now
  );

  
  const historyNormal = tickets.filter(t => t.status === 'Confirmed' && t.event?.type === 'Normal');
  const historyMerchandise = tickets.filter(t => t.status === 'Confirmed' && t.event?.type === 'Merchandise');
  const historyCompleted = tickets.filter(t => t.status === 'Confirmed' && t.event && new Date(t.event.eventEndDate) <= now);
  const historyCancelled = tickets.filter(t => t.status === 'Cancelled' || t.status === 'Rejected');

  
  const getTabContent = () => {
    let currentList = [];
    if (activeTab === 'Normal') currentList = historyNormal;
    if (activeTab === 'Merchandise') currentList = historyMerchandise;
    if (activeTab === 'Completed') currentList = historyCompleted;
    if (activeTab === 'Cancelled/Rejected') currentList = historyCancelled;

    if (currentList.length === 0) {
      return <p className="text-gray-500 italic py-4">No records found for this category.</p>;
    }

    return (
      <div className="space-y-4">
        {currentList.map(ticket => (
          <div key={ticket._id} className="bg-gray-700 p-4 rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center border border-gray-600 gap-4">
            <div>
              <h4 className="font-bold text-lg text-white">{ticket.event?.name || 'Deleted Event'}</h4>
              <p className="text-sm text-gray-400">By: {ticket.event?.organizer?.firstName || 'Unknown'}</p>
              <div className="flex gap-2 mt-2 text-xs font-bold">
                <span className={`px-2 py-1 rounded uppercase ${ticket.event?.type === 'Normal' ? 'bg-blue-900 text-blue-200' : 'bg-purple-900 text-purple-200'}`}>
                  {ticket.event?.type || 'N/A'}
                </span>
                <span className={`px-2 py-1 rounded uppercase ${ticket.status === 'Confirmed' ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
                  {ticket.status}
                </span>
              </div>
            </div>
            
            <div className="text-right w-full md:w-auto">
              <p className="text-sm text-gray-400 mb-1">Ticket ID</p>
              <button 
                onClick={() => setSelectedTicket(ticket)}
                className="text-blue-400 font-mono bg-gray-900 px-3 py-1 rounded border border-gray-600 hover:border-blue-500 transition cursor-pointer"
              >
                {ticket.ticketId}
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-6xl mx-auto space-y-10">
        
        <h1 className="text-4xl font-bold text-blue-400">My Dashboard</h1>

        {}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
          <h2 className="text-2xl font-bold mb-6 text-white border-b border-gray-700 pb-2">🚀 Upcoming Events</h2>
          {upcomingTickets.length === 0 ? (
            <p className="text-gray-400 bg-gray-900 p-4 rounded border border-gray-700">You have no upcoming events. Head to the Browse page to find some!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingTickets.map(ticket => (
                <div 
                  key={ticket._id} 
                  
                  onClick={() => navigate(`/events/${ticket.event._id}`)}
                  className="bg-gray-900 p-5 rounded-lg border border-gray-700 shadow flex flex-col justify-between cursor-pointer hover:border-blue-500 hover:bg-gray-800 transition transform hover:-translate-y-1"
                >
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1 truncate">{ticket.event?.name}</h3>
                    <p className="text-sm text-blue-400 mb-4">{ticket.event?.organizer?.firstName}</p>
                    <p className="text-sm text-gray-300 mb-2">
                      📅 {ticket.event ? new Date(ticket.event.eventStartDate).toLocaleString() : 'N/A'}
                    </p>
                    <p className="text-sm text-gray-300 mb-4">
                      🎟️ Type: <span className="font-bold">{ticket.event?.type}</span>
                    </p>
                  </div>
                  
                  {}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation(); 
                      setSelectedTicket(ticket);
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-bold transition z-10 relative"
                  >
                    View Ticket
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {}
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
          <h2 className="text-2xl font-bold mb-6 text-white border-b border-gray-700 pb-2">📚 Participation History</h2>
          
          {}
          <div className="flex overflow-x-auto gap-2 mb-6 border-b border-gray-700 pb-2">
            {['Normal', 'Merchandise', 'Completed', 'Cancelled/Rejected'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 font-bold rounded-t-lg transition whitespace-nowrap ${
                  activeTab === tab 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {}
          <div className="bg-gray-900 p-4 rounded-b-lg rounded-tr-lg border border-gray-700">
            {getTabContent()}
          </div>
        </section>

      </div>

      {}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 p-8 rounded-xl shadow-2xl max-w-sm w-full border border-gray-600 text-center relative">
            <button 
              onClick={() => setSelectedTicket(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl font-bold"
            >
              ✕
            </button>
            <h2 className="text-2xl font-bold text-white mb-2">Your Ticket</h2>
            <p className="text-gray-400 mb-6">{selectedTicket.event?.name}</p>
            
            <div className="bg-white p-4 rounded-lg inline-block mb-6">
              <img src={selectedTicket.qrCode} alt="Ticket QR" className="w-48 h-48 mx-auto" />
            </div>
            
            <p className="text-sm text-gray-500 uppercase tracking-widest mb-1">Ticket ID</p>
            <p className="font-mono text-xl text-blue-400 font-bold bg-gray-900 py-2 rounded border border-gray-700">
              {selectedTicket.ticketId}
            </p>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;