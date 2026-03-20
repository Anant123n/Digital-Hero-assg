import { useEffect, useState } from 'react';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { Trophy, Calendar, Hash } from 'lucide-react';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function DrawResults() {
  const { backendUrl } = useApp();
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${backendUrl}/api/draws/results`)
      .then(({ data }) => { if (data.success) setDraws(data.draws); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-black pt-24 pb-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
              <Trophy className="w-10 h-10 text-amber-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Draw Results</h1>
          <p className="text-gray-400">Monthly prize draws — 5-Match (40%) | 4-Match (35%) | 3-Match (25%)</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
          </div>
        ) : draws.length === 0 ? (
          <div className="text-center py-20">
            <Trophy className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500">No draws have been run yet.</p>
            <p className="text-gray-600 text-sm mt-1">Check back after the first monthly draw!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {draws.map(draw => (
              <div key={draw._id} className="bg-gray-900/60 border border-gray-800 rounded-2xl overflow-hidden">
                {/* Draw Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-800">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-amber-400" />
                    <h2 className="text-white font-bold text-lg">
                      {MONTH_NAMES[draw.month - 1]} {draw.year} Draw
                    </h2>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      draw.status === 'drawn' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {draw.status}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-gray-400 text-xs">Prize Pool</div>
                    <div className="text-white font-bold">₹{draw.prizePool?.toLocaleString() || 0}</div>
                  </div>
                </div>

                {/* Drawn Numbers */}
                <div className="p-5 border-b border-gray-800">
                  <p className="text-gray-400 text-sm mb-3 flex items-center gap-2">
                    <Hash className="w-4 h-4" />Drawn Numbers
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    {draw.drawnNumbers.map((n, i) => (
                      <div key={i} className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-emerald-500/30">
                        {n}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Winners */}
                <div className="p-5 grid md:grid-cols-3 gap-4">
                  {[
                    { tier: 'tier5', label: '5-Match', color: 'amber', share: '40%' },
                    { tier: 'tier4', label: '4-Match', color: 'blue', share: '35%' },
                    { tier: 'tier3', label: '3-Match', color: 'purple', share: '25%' },
                  ].map(({ tier, label, color, share }) => {
                    const winners = draw.winners[tier] || [];
                    return (
                      <div key={tier} className={`p-4 bg-${color}-500/5 border border-${color}-500/10 rounded-xl`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-${color}-400 font-semibold text-sm`}>{label}</span>
                          <span className="text-gray-500 text-xs">{share} pool</span>
                        </div>
                        {winners.length === 0 ? (
                          <p className="text-gray-600 text-xs">No winners</p>
                        ) : (
                          <div className="space-y-1">
                            {winners.map((w, i) => (
                              <div key={i} className="flex items-center justify-between">
                                <span className="text-gray-300 text-sm">{w.userId?.name || 'Anonymous'}</span>
                                <span className="text-white text-sm font-medium">₹{Math.floor(w.prize || 0)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {draw.jackpotRollover > 0 && (
                  <div className="px-5 pb-5">
                    <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 text-sm">
                      🎯 Jackpot Rollover: ₹{draw.jackpotRollover.toLocaleString()} added to next month!
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
