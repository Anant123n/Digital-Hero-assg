import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { Heart, CheckCircle, Search, ExternalLink } from 'lucide-react';

export default function CharitySelect() {
  const { backendUrl, token, user, refreshUser } = useApp();
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selecting, setSelecting] = useState(null);

  useEffect(() => {
    fetchCharities();
  }, []);

  const fetchCharities = async (q = '') => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/charities${q ? `?search=${q}` : ''}`);
      if (data.success) setCharities(data.charities);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    fetchCharities(e.target.value);
  };

  const handleSelect = async (charityId) => {
    if (!token) return toast.error('Please login first');
    setSelecting(charityId);
    try {
      const { data } = await axios.put(
        `${backendUrl}/api/users/charity`,
        { charityId },
        { headers: { token } }
      );
      if (data.success) {
        toast.success('Charity updated!');
        refreshUser();
      }
    } catch {
      toast.error('Failed to update charity');
    } finally {
      setSelecting(null);
    }
  };

  return (
    <div className="min-h-screen bg-black pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
              <Heart className="w-10 h-10 text-red-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Choose Your Charity</h1>
          <p className="text-gray-400">10% of your subscription goes directly to your chosen charity</p>
        </div>

        {user?.charity && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <p className="text-emerald-300 text-sm">
              Currently supporting: <span className="font-bold text-emerald-400">{user.charity.name}</span>
            </p>
          </div>
        )}

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Search charities..."
            className="w-full pl-12 pr-4 py-4 bg-gray-900 border border-gray-700 text-white rounded-2xl focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
          </div>
        ) : charities.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Heart className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No charities found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {charities.map(charity => {
              const isSelected = user?.charity?._id === charity._id;
              return (
                <div
                  key={charity._id}
                  className={`p-5 border rounded-2xl transition-all ${isSelected
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-gray-900/60 border-gray-800 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                        {charity.name}
                        {isSelected && <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                      </h3>
                      <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full mt-1 inline-block">{charity.category}</span>
                      <p className="text-gray-400 text-sm mt-2 leading-relaxed line-clamp-2">{charity.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-4">
                    {charity.website && (
                      <a href={charity.website} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors">
                        <ExternalLink className="w-3 h-3" />Website
                      </a>
                    )}
                    {token && (
                      <button
                        onClick={() => handleSelect(charity._id)}
                        disabled={isSelected || selecting === charity._id}
                        className={`ml-auto px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                          isSelected
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                            : 'bg-emerald-500 text-black hover:bg-emerald-400'
                        }`}
                      >
                        {selecting === charity._id ? 'Saving...' : isSelected ? 'Selected ✓' : 'Select'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
