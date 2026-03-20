import { useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { CheckCircle, Trophy, ArrowRight } from 'lucide-react';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const { backendUrl, token, refreshUser } = useApp();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId && token) {
      // Verify and refresh user data
      axios.get(`${backendUrl}/api/subscription/verify-session?sessionId=${sessionId}`, {
        headers: { token }
      }).then(() => {
        refreshUser();
      });
    }
  }, [sessionId, token]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(52,211,153,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(52,211,153,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl" />

      <div className="relative z-10 text-center max-w-md w-full">
        <div className="bg-gray-900/80 backdrop-blur border border-gray-800 rounded-3xl p-10 shadow-2xl">
          <div className="flex justify-center mb-6">
            <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-full animate-pulse">
              <CheckCircle className="w-16 h-16 text-emerald-400" />
            </div>
          </div>

          <h1 className="text-3xl font-extrabold text-white mb-3">Payment Successful!</h1>
          <p className="text-gray-400 mb-8 leading-relaxed">
            Welcome to GolfCharity! You're now subscribed and eligible for monthly prize draws. Start entering your scores!
          </p>

          <div className="space-y-3 text-left mb-8 text-sm">
            {[
              '✅ Subscription activated',
              '✅ Monthly draw entry unlocked',
              '✅ Score entry enabled',
              '✅ 10% going to your charity',
            ].map(item => (
              <p key={item} className="text-gray-300">{item}</p>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <Link
              to="/scores"
              className="flex items-center justify-center gap-2 w-full py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all"
            >
              <Trophy className="w-5 h-5" />Enter Your Scores
            </Link>
            <Link
              to="/dashboard"
              className="flex items-center justify-center gap-2 w-full py-3 bg-gray-800 text-white font-semibold rounded-xl hover:bg-gray-700 transition-all"
            >
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
