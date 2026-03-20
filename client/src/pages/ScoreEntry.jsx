import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { Target, Info, Minus, Plus } from 'lucide-react';

export default function ScoreEntry() {
  const { backendUrl, token, isSubscribed, refreshUser, user } = useApp();
  const navigate = useNavigate();
  const [score, setScore] = useState(18);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isSubscribed) return toast.error('Active subscription required to enter scores');
    setLoading(true);
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/scores/submit`,
        { score },
        { headers: { token } }
      );
      if (data.success) {
        toast.success(data.message);
        refreshUser();
        navigate('/dashboard');
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit score');
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = score >= 36 ? 'text-emerald-400' : score >= 20 ? 'text-blue-400' : score >= 10 ? 'text-amber-400' : 'text-red-400';
  const scoreLabel = score >= 36 ? 'Excellent' : score >= 20 ? 'Good' : score >= 10 ? 'Average' : 'Below Average';

  return (
    <div className="min-h-screen bg-black pt-24 pb-12 px-4">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(52,211,153,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(52,211,153,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />

      <div className="relative z-10 max-w-lg mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
              <Target className="w-10 h-10 text-blue-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Enter Your Score</h1>
          <p className="text-gray-400">Stableford format — Range 1 to 45 points</p>
        </div>

        {/* Current scores summary */}
        {user?.scores?.length > 0 && (
          <div className="mb-6 p-4 bg-gray-900/60 border border-gray-800 rounded-2xl">
            <p className="text-gray-400 text-sm mb-2 font-medium">Your current scores:</p>
            <div className="flex gap-2 flex-wrap">
              {user.scores.map((s, i) => (
                <span key={i} className="px-3 py-1.5 bg-gray-800 border border-gray-700 text-white rounded-lg text-sm font-mono">{s}</span>
              ))}
            </div>
            {user.scores.length === 5 && (
              <p className="text-amber-400 text-xs mt-2 flex items-center gap-1">
                <Info className="w-3 h-3" />
                New score will replace oldest ({user.scores[0]})
              </p>
            )}
          </div>
        )}

        <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Score Picker */}
            <div className="text-center">
              <div className={`text-8xl font-extrabold mb-2 transition-colors ${scoreColor}`}>{score}</div>
              <div className={`text-sm font-medium ${scoreColor}`}>{scoreLabel}</div>

              <div className="flex items-center justify-center gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => setScore(s => Math.max(1, s - 1))}
                  className="p-3 bg-gray-800 border border-gray-700 rounded-xl hover:bg-gray-700 text-white transition-all"
                >
                  <Minus className="w-5 h-5" />
                </button>

                <input
                  type="range"
                  min="1"
                  max="45"
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  className="w-48 h-2 accent-emerald-400"
                />

                <button
                  type="button"
                  onClick={() => setScore(s => Math.min(45, s + 1))}
                  className="p-3 bg-gray-800 border border-gray-700 rounded-xl hover:bg-gray-700 text-white transition-all"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              <div className="flex justify-between text-xs text-gray-600 w-56 mx-auto mt-1">
                <span>1</span><span>45</span>
              </div>
            </div>

            {/* Manual input */}
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block text-center">Or type manually</label>
              <input
                type="number"
                min="1"
                max="45"
                value={score}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 1 && val <= 45) setScore(val);
                }}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 text-white text-center rounded-xl focus:outline-none focus:border-emerald-500 transition-colors text-2xl font-mono"
              />
            </div>

            {!isSubscribed && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center">
                ⚠️ You need an active subscription to submit scores.
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !isSubscribed}
              className="w-full py-4 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-emerald-500/30 text-lg"
            >
              {loading ? 'Submitting...' : `Submit Score: ${score} pts`}
            </button>
          </form>

          {/* Info */}
          <div className="mt-6 p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
            <p className="text-xs text-gray-400 flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
              The system keeps only your last 5 Stableford scores. In a draw, your scores will be compared against 5 randomly drawn numbers (1–45). Match 5, 4, or 3 to win a prize.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
