import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { Trophy, Target, Heart, Award, Upload, LogOut, CreditCard, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';

export default function Dashboard() {
  const { backendUrl, user, token, isSubscribed, logout, refreshUser } = useApp();
  const [winnings, setWinnings] = useState([]);
  const [subDetails, setSubDetails] = useState(null);

  useEffect(() => {
    if (token) {
      axios.get(`${backendUrl}/api/draws/my-winnings`, { headers: { token } })
        .then(({ data }) => { if (data.success) setWinnings(data.winnings); });
      axios.get(`${backendUrl}/api/subscription/status`, { headers: { token } })
        .then(({ data }) => { if (data.success) setSubDetails(data.subscription); });
    }
  }, [token]);

  if (!user) return null;

  const scoreCount = user.scores?.length || 0;
  const eligible = scoreCount === 5 && isSubscribed;

  return (
    <div className="min-h-screen bg-black pt-20 px-4 pb-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Welcome, <span className="text-emerald-400">{user.name.split(' ')[0]}</span>
            </h1>
            <p className="text-gray-400 mt-1">Your GolfCharity dashboard</p>
          </div>
          <button onClick={logout} className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl hover:bg-red-500/20 transition-all text-sm">
            <LogOut className="w-4 h-4" />Logout
          </button>
        </div>

        {/* Status Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Subscription */}
          <div className={`p-5 rounded-2xl border ${isSubscribed ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/20'}`}>
            <div className="flex items-center gap-2 mb-2">
              {isSubscribed ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-red-400" />}
              <span className="text-sm font-medium text-gray-300">Subscription</span>
            </div>
            <div className={`text-xl font-bold ${isSubscribed ? 'text-emerald-400' : 'text-red-400'}`}>
              {isSubscribed ? user.subscriptionPlan?.toUpperCase() : 'Inactive'}
            </div>
            {!isSubscribed && (
              <Link to="/pricing" className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300">
                <CreditCard className="w-3 h-3" />Subscribe now
              </Link>
            )}
          </div>

          {/* Scores */}
          <div className="p-5 rounded-2xl border bg-gray-900/60 border-gray-700">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-blue-400" />
              <span className="text-sm font-medium text-gray-300">Scores Entered</span>
            </div>
            <div className="text-xl font-bold text-white">{scoreCount} / 5</div>
            {/* Score visualization */}
            <div className="flex gap-1.5 mt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={`h-2 flex-1 rounded-full ${i < scoreCount ? 'bg-blue-400' : 'bg-gray-700'}`} />
              ))}
            </div>
          </div>

          {/* Draw Eligibility */}
          <div className={`p-5 rounded-2xl border ${eligible ? 'bg-amber-500/10 border-amber-500/30' : 'bg-gray-900/60 border-gray-700'}`}>
            <div className="flex items-center gap-2 mb-2">
              <Trophy className={`w-5 h-5 ${eligible ? 'text-amber-400' : 'text-gray-500'}`} />
              <span className="text-sm font-medium text-gray-300">Draw Eligibility</span>
            </div>
            <div className={`text-xl font-bold ${eligible ? 'text-amber-400' : 'text-gray-400'}`}>
              {eligible ? 'Eligible ✓' : 'Not Eligible'}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {!isSubscribed ? 'Need active subscription' : scoreCount < 5 ? `Need ${5 - scoreCount} more score(s)` : 'You are in the draw!'}
            </p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Scores Panel */}
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-semibold flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-400" /> My Scores (Last 5)
              </h2>
              <Link to="/scores" className="text-xs text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 px-3 py-1.5 rounded-lg">
                + Add Score
              </Link>
            </div>

            {user.scores?.length === 0 ? (
              <div className="text-center py-8">
                <Target className="w-10 h-10 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">No scores yet</p>
                {isSubscribed ? (
                  <Link to="/scores" className="mt-2 inline-block text-emerald-400 text-sm hover:underline">Enter your first score</Link>
                ) : (
                  <Link to="/pricing" className="mt-2 inline-block text-emerald-400 text-sm hover:underline">Subscribe to enter scores</Link>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {user.scores.map((score, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <span className="text-gray-400 text-sm">Score #{i + 1}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-white">{score}</span>
                      <span className="text-xs text-gray-500">pts</span>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs ${score >= 36 ? 'bg-emerald-500/20 text-emerald-400' : score >= 20 ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-700 text-gray-400'}`}>
                      {score >= 36 ? 'Excellent' : score >= 20 ? 'Good' : 'Average'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Charity */}
            <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-white font-semibold flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-red-400" /> My Charity
              </h2>
              {user.charity ? (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-white font-medium">{user.charity.name}</div>
                    <div className="text-xs text-gray-400 mt-1">{user.charity.description?.slice(0, 60)}...</div>
                  </div>
                  <Link to="/charities" className="text-xs text-emerald-400 hover:text-emerald-300 whitespace-nowrap ml-2">Change</Link>
                </div>
              ) : (
                <div className="text-center py-4">
                  <Heart className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm mb-2">No charity selected</p>
                  <Link to="/charities" className="text-emerald-400 text-sm hover:underline">Choose a charity</Link>
                </div>
              )}
            </div>

            {/* Winnings */}
            <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-white font-semibold flex items-center gap-2 mb-4">
                <Award className="w-5 h-5 text-amber-400" /> My Winnings
              </h2>
              {winnings.length === 0 ? (
                <div className="text-center py-4">
                  <Trophy className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">No winnings yet</p>
                  <p className="text-gray-600 text-xs mt-1">Complete 5 scores to enter the draw</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {winnings.slice(0, 3).map((w, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                      <span className="text-gray-400 text-sm">{w.month}/{w.year}</span>
                      <span className="text-amber-400 font-semibold">{w.tier}-Match</span>
                      <span className="text-white font-bold">₹{(w.prize || 0).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
              {winnings.length > 0 && user.winnerProofStatus !== 'approved' && (
                <Link to="/upload-proof" className="mt-4 flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300">
                  <Upload className="w-4 h-4" />Upload winner proof for verification
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {[
            { to: '/scores', icon: Target, label: 'Enter Score', color: 'blue' },
            { to: '/pricing', icon: CreditCard, label: 'Manage Plan', color: 'emerald' },
            { to: '/charities', icon: Heart, label: 'My Charity', color: 'red' },
            { to: '/draws', icon: Trophy, label: 'Draw Results', color: 'amber' },
          ].map(({ to, icon: Icon, label, color }) => (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-2 p-4 bg-gray-900/60 border border-gray-800 rounded-2xl hover:border-${color}-500/40 transition-all group`}
            >
              <Icon className={`w-6 h-6 text-${color}-400 group-hover:scale-110 transition-transform`} />
              <span className="text-xs text-gray-300 font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
