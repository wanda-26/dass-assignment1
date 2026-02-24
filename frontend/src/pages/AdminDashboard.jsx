import { useEffect, useState } from 'react';
import API from '../api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ participants: 0, organizers: 0, events: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await API.get('/auth/stats');
        setStats(data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch admin stats", error);
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8 min-h-screen bg-gray-900 text-white text-center">Loading Stats...</div>;

  return (
    <div className="p-8 min-h-screen bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold text-blue-400">Admin Dashboard</h1>
        
        {}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-lg">
            <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Total Participants</h3>
            <p className="text-5xl font-bold text-blue-400">{stats.participants}</p>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-lg">
            <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Active Clubs</h3>
            <p className="text-5xl font-bold text-purple-400">{stats.organizers}</p>
          </div>

          <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-lg">
            <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Active Events</h3>
            <p className="text-5xl font-bold text-green-400">{stats.events}</p>
          </div>

        </div>

        {}
        <div className="bg-gray-800 p-8 rounded-lg border border-gray-700">
            <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
            <p className="text-gray-400 mb-6">Manage the Felicity ecosystem from here.</p>
            <div className="flex gap-4">
                <a href="/admin/manage-clubs" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded font-bold transition">
                    Manage Clubs
                </a>
                {}
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;