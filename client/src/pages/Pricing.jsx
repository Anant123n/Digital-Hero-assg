import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { Check, Trophy, Star, Zap, Shield } from 'lucide-react';

const plans = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: '₹999',
    period: '/month',
    description: 'Perfect for getting started',
    badge: null,
    color: 'emerald',
    features: [
      'Enter Stableford scores (rolling 5)',
      'Monthly prize draw entry',
      '10% to your chosen charity',
      'Winner verification access',
      'Draw results access',
    ],
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: '₹7,999',
    period: '/year',
    description: 'Save ₹3,989 • 2 months free!',
    badge: 'Best Value',
    color: 'amber',
    features: [
      'Everything in Monthly',
      '12 draw entries guaranteed',
      'Priority winner verification',
      'Advanced analytics dashboard',
      'Early access to new features',
    ],
  },
];

export default function Pricing() {
  const { backendUrl, token, user, isSubscribed, refreshUser } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);

  const planAmount = { monthly: 999, yearly: 7999 };
  const planLabel = { monthly: 'Monthly Plan — 1 Month Subscription', yearly: 'Yearly Plan — 12 Month Subscription' };

  // Open Razorpay checkout widget
  const initPayment = (order, planId) => {
    if (!window.Razorpay) {
      toast.error('Razorpay SDK not loaded. Please refresh and try again.');
      setLoading(null);
      return;
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: 'GolfCharity',
      description: planLabel[planId],
      order_id: order.id,
      handler: async (response) => {
        try {
          const { data } = await axios.post(
            `${backendUrl}/api/subscription/verify-razor`,
            response,
            { headers: { token } }
          );

          if (data.success) {
            await refreshUser();
            toast.success('Subscription activated successfully!');
            navigate('/dashboard');
          } else {
            toast.error(data.message);
          }
        } catch (err) {
          console.error(err);
          toast.error('Payment verification failed');
        }
      },
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
      },
      theme: { color: '#10b981' }, // emerald-500
      modal: {
        ondismiss: () => setLoading(null),
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
    setLoading(null);
  };

  // Call backend to create Razorpay order
  const handlePayment = async (planId) => {
    if (!user) {
      toast.error('Please login first');
      return navigate('/login');
    }

    setLoading(planId);
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/subscription/pay-razor`,
        { planId },
        { headers: { token } }
      );

      if (!data.success) {
        toast.error(data.message);
        setLoading(null);
        return;
      }

      const order = data.data.order;
      initPayment(order, planId);
    } catch (err) {
      console.error(err);
      toast.error('Payment initiation failed');
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-black pt-24 pb-16 px-4">
      {/* Razorpay SDK loaded from CDN */}
      <script src="https://checkout.razorpay.com/v1/checkout.js"></script>

      <div className="absolute inset-0 bg-[linear-gradient(rgba(52,211,153,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(52,211,153,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
      <div className="absolute top-40 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-600/5 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-sm font-medium mb-6">
            <Star className="w-4 h-4 fill-emerald-400" />Simple, Transparent Pricing
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
            Choose Your <span className="bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">Plan</span>
          </h1>
          <p className="text-gray-400 text-lg">Subscribe via Razorpay. Secure & instant payment.</p>
        </div>

        {isSubscribed && (
          <div className="mb-8 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center">
            <p className="text-emerald-400 font-medium">
              ✅ You are currently on the <strong>{user?.subscriptionPlan?.toUpperCase()}</strong> plan.
            </p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {plans.map(plan => (
            <div
              key={plan.id}
              className={`relative p-8 border rounded-3xl transition-all ${
                plan.badge
                  ? 'bg-gradient-to-b from-amber-500/10 to-gray-900/80 border-amber-500/30 shadow-xl shadow-amber-500/10'
                  : 'bg-gray-900/60 border-gray-800 hover:border-gray-600'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-amber-500 text-black text-xs font-bold rounded-full">
                  {plan.badge}
                </div>
              )}

              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`p-2 rounded-lg ${plan.color === 'amber' ? 'bg-amber-500/20' : 'bg-emerald-500/20'}`}>
                    {plan.color === 'amber' ? <Zap className="w-4 h-4 text-amber-400" /> : <Trophy className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <h3 className="text-white font-bold text-lg">{plan.name}</h3>
                </div>
                <div className="flex items-baseline gap-1 mt-3">
                  <span className={`text-4xl font-extrabold ${plan.color === 'amber' ? 'text-amber-400' : 'text-white'}`}>{plan.price}</span>
                  <span className="text-gray-400 text-sm">{plan.period}</span>
                </div>
                <p className="text-gray-400 text-sm mt-1">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-300">
                    <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${plan.color === 'amber' ? 'text-amber-400' : 'text-emerald-400'}`} />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                id={`subscribe-${plan.id}`}
                onClick={() => handlePayment(plan.id)}
                disabled={loading === plan.id || (isSubscribed && user?.subscriptionPlan === plan.id)}
                className={`w-full py-4 font-bold rounded-2xl transition-all text-sm shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                  plan.color === 'amber'
                    ? 'bg-amber-500 text-black hover:bg-amber-400 shadow-amber-500/30'
                    : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-emerald-500/30'
                }`}
              >
                {loading === plan.id
                  ? 'Opening Razorpay...'
                  : isSubscribed && user?.subscriptionPlan === plan.id
                  ? 'Current Plan'
                  : `Subscribe ${plan.name}`}
              </button>
            </div>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap justify-center gap-6 mt-14 text-sm text-gray-500">
          <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-emerald-400" />Secured by Razorpay</div>
          <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" />Instant activation</div>
          <div className="flex items-center gap-2"><Star className="w-4 h-4 text-emerald-400" />10% to charity</div>
        </div>
      </div>
    </div>
  );
}
