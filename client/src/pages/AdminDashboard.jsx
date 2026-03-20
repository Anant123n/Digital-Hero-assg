import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { Users, Trophy, Heart, BarChart3, CheckCircle, XCircle, PlayCircle, Plus, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
  const { backendUrl, token } = useApp();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingVerifications, setPendingVerifications] = useState([]);
  const [charities, setCharities] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [drawLoading, setDrawLoading] = useState(false);
  const [newCharity, setNewCharity] = useState({ name: '', description: '', website: '', category: 'General' });
  const [addingCharity, setAddingCharity] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const headers = { token };

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [statsRes, usersRes, pendRes, charRes] = await Promise.all([
        axios.get(`${backendUrl}/api/admin/stats`, { headers }),
        axios.get(`${backendUrl}/api/admin/users`, { headers }),
        axios.get(`${backendUrl}/api/admin/pending-verifications`, { headers }),
        axios.get(`${backendUrl}/api/charities`),
      ]);
      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (usersRes.data.success) setUsers(usersRes.data.users);
      if (pendRes.data.success) setPendingVerifications(pendRes.data.users);
      if (charRes.data.success) setCharities(charRes.data.charities);
    } catch (err) {
      console.error(err);
    }
  };

  const runDraw = async () => {
    if (!window.confirm('Run the monthly prize draw now?')) return;
    setDrawLoading(true);
    try {
      const { data } = await axios.post(`${backendUrl}/api/draws/run`, {}, { headers });
      if (data.success) {
        toast.success(`Draw complete! Numbers: ${data.drawnNumbers.join(', ')}`);
        fetchAll();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Draw failed');
    } finally {
      setDrawLoading(false);
    }
  };

  const verifyWinner = async (userId, status) => {
    try {
      const { data } = await axios.put(`${backendUrl}/api/admin/verify-winner`, { userId, status }, { headers });
      if (data.success) {
        toast.success(`Winner ${status}`);
        fetchAll();
      }
    } catch {
      toast.error('Failed to update');
    }
  };

  const addCharity = async (e) => {
    e.preventDefault();
    setAddingCharity(true);
    try {
      const { data } = await axios.post(`${backendUrl}/api/charities`, newCharity, { headers });
      if (data.success) {
        toast.success('Charity added!');
        setNewCharity({ name: '', description: '', website: '', category: 'General' });
        setShowAddForm(false);
        fetchAll();
      }
    } catch {
      toast.error('Failed to add charity');
    } finally {
      setAddingCharity(false);
    }
  };

  const deleteCharity = async (id) => {
    try {
      await axios.delete(`${backendUrl}/api/charities/${id}`, { headers });
      toast.success('Charity deactivated');
      fetchAll();
    } catch {
      toast.error('Failed to deactivate');
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'users', label: `Users (${users.length})`, icon: Users },
    { id: 'verifications', label: `Proofs (${pendingVerifications.length})`, icon: CheckCircle },
    { id: 'charities', label: `Charities (${charities.length})`, icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-black pt-20 px-4 pb-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-gray-400 mt-1">Manage the GolfCharity platform</p>
          </div>
          <button
            onClick={runDraw}
            disabled={drawLoading}
            className="flex items-center gap-2 px-5 py-3 bg-amber-500 text-black font-bold rounded-xl hover:bg-amber-400 disabled:opacity-50 transition-all shadow-lg shadow-amber-500/30"
          >
            <PlayCircle className="w-5 h-5" />
            {drawLoading ? 'Running...' : 'Run Monthly Draw'}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-800 mb-8 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                activeTab === id
                  ? 'border-emerald-500 text-emerald-400'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />{label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label: 'Total Users', value: stats.totalUsers, color: 'emerald' },
              { label: 'Active Subscribers', value: stats.activeSubscribers, color: 'blue' },
              { label: 'Charities', value: stats.totalCharities, color: 'red' },
              { label: 'Draws Completed', value: stats.totalDraws, color: 'amber' },
              { label: 'Pending Verifications', value: stats.pendingVerifications, color: 'purple' },
              { label: 'Total Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, color: 'green' },
            ].map(({ label, value, color }) => (
              <div key={label} className={`p-6 bg-gray-900/60 border border-${color}-500/20 rounded-2xl`}>
                <p className="text-gray-400 text-sm mb-2">{label}</p>
                <p className={`text-3xl font-extrabold text-${color}-400`}>{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-800">
                  <tr className="text-gray-400 text-xs uppercase text-left">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Scores</th>
                    <th className="px-4 py-3">Charity</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u => u.role !== 'admin').map(u => (
                    <tr key={u._id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                      <td className="px-4 py-3 text-white text-sm">{u.name}</td>
                      <td className="px-4 py-3 text-gray-400 text-sm">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs ${u.subscriptionPlan ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-700 text-gray-400'}`}>
                          {u.subscriptionPlan || 'None'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-300 text-sm">{u.scores?.length || 0}/5</td>
                      <td className="px-4 py-3 text-gray-400 text-sm">{u.charity?.name || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          u.subscriptionStatus === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-700 text-gray-400'
                        }`}>
                          {u.subscriptionStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Verifications Tab */}
        {activeTab === 'verifications' && (
          <div>
            {pendingVerifications.length === 0 ? (
              <div className="text-center py-20 text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No pending verifications</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingVerifications.map(u => (
                  <div key={u._id} className="bg-gray-900/60 border border-gray-800 rounded-2xl p-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-white font-medium">{u.name}</p>
                      <p className="text-gray-400 text-sm">{u.email}</p>
                      {u.winnerProof && (
                        <a href={`${backendUrl}${u.winnerProof}`} target="_blank" rel="noopener noreferrer"
                          className="text-blue-400 text-xs mt-1 hover:underline">View proof image →</a>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => verifyWinner(u._id, 'approved')}
                        className="flex items-center gap-1 px-4 py-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl hover:bg-emerald-500/30 transition-all text-sm">
                        <CheckCircle className="w-4 h-4" />Approve
                      </button>
                      <button onClick={() => verifyWinner(u._id, 'rejected')}
                        className="flex items-center gap-1 px-4 py-2 bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/30 transition-all text-sm">
                        <XCircle className="w-4 h-4" />Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Charities Tab */}
        {activeTab === 'charities' && (
          <div>
            <div className="flex justify-end mb-4">
              <button onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-black font-semibold rounded-xl hover:bg-emerald-400 transition-all text-sm">
                <Plus className="w-4 h-4" />Add Charity
              </button>
            </div>

            {showAddForm && (
              <form onSubmit={addCharity} className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 mb-6 space-y-4">
                <h3 className="text-white font-semibold">Add New Charity</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <input required value={newCharity.name} onChange={e => setNewCharity({...newCharity, name: e.target.value})}
                    placeholder="Charity Name" className="px-4 py-3 bg-gray-800 border border-gray-700 text-white rounded-xl focus:outline-none focus:border-emerald-500 text-sm" />
                  <input value={newCharity.website} onChange={e => setNewCharity({...newCharity, website: e.target.value})}
                    placeholder="Website URL" className="px-4 py-3 bg-gray-800 border border-gray-700 text-white rounded-xl focus:outline-none focus:border-emerald-500 text-sm" />
                </div>
                <input value={newCharity.category} onChange={e => setNewCharity({...newCharity, category: e.target.value})}
                  placeholder="Category" className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white rounded-xl focus:outline-none focus:border-emerald-500 text-sm" />
                <textarea required value={newCharity.description} onChange={e => setNewCharity({...newCharity, description: e.target.value})}
                  placeholder="Description" rows={3} className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white rounded-xl focus:outline-none focus:border-emerald-500 text-sm resize-none" />
                <button type="submit" disabled={addingCharity}
                  className="px-6 py-2 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 disabled:opacity-50 text-sm">
                  {addingCharity ? 'Adding...' : 'Add Charity'}
                </button>
              </form>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              {charities.map(c => (
                <div key={c._id} className="flex items-start justify-between p-4 bg-gray-900/60 border border-gray-800 rounded-2xl">
                  <div>
                    <p className="text-white font-medium">{c.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{c.category}</p>
                    <p className="text-gray-400 text-sm mt-1 line-clamp-2">{c.description}</p>
                  </div>
                  <button onClick={() => deleteCharity(c._id)}
                    className="ml-3 p-2 text-gray-500 hover:text-red-400 transition-colors flex-shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
