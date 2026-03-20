import { Link } from 'react-router-dom';
import { Trophy, Target, Heart, Users, Star, ChevronRight, Award, TrendingUp } from 'lucide-react';

const stats = [
  { label: 'Active Subscribers', value: '2.4K+', icon: Users },
  { label: 'Prize Pool This Month', value: '₹1.2L', icon: Trophy },
  { label: 'Charities Supported', value: '18', icon: Heart },
  { label: 'Draws Completed', value: '24', icon: Award },
];

const features = [
  {
    icon: Target,
    title: 'Stableford Score System',
    desc: 'Enter your last 5 golf scores in Stableford format (1–45). Newest always replaces oldest.',
  },
  {
    icon: Trophy,
    title: 'Monthly Prize Draws',
    desc: '5-Number, 4-Number, and 3-Number Match tiers with jackpot rollover when no 5-match winners.',
  },
  {
    icon: Heart,
    title: 'Charity Integration',
    desc: 'Choose your cause. 10% of every subscription goes directly to your selected charity.',
  },
  {
    icon: TrendingUp,
    title: 'Prize Pool Logic',
    desc: '40% → 5-Match | 35% → 4-Match | 25% → 3-Match. Prizes split equally within each tier.',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        {/* Ambient glow */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-emerald-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-amber-500/5 rounded-full blur-2xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-emerald-500/5 rounded-full blur-2xl" />
          {/* Grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(52,211,153,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(52,211,153,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>

        <div className="relative z-10 text-center max-w-5xl mx-auto px-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-sm font-medium mb-8">
            <Star className="w-4 h-4 fill-emerald-400" />
            Golf Meets Purpose
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
            Play Golf.{' '}
            <span className="bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">
              Win Big.
            </span>
            <br />
            <span className="bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">
              Give Back.
            </span>
          </h1>

          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Subscribe monthly or yearly, log your Stableford scores, enter the prize draw,
            and make a difference — all in one platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="group flex items-center justify-center gap-2 px-8 py-4 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/30 text-lg"
            >
              Start Your Journey
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/draws"
              className="flex items-center justify-center gap-2 px-8 py-4 bg-white/5 border border-white/10 text-white font-semibold rounded-xl hover:bg-white/10 transition-all text-lg"
            >
              <Trophy className="w-5 h-5 text-amber-400" />
              View Draw Results
            </Link>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-emerald-500/40 rounded-full flex items-start justify-center pt-2">
            <div className="w-1 h-2 bg-emerald-400 rounded-full" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-emerald-800/20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="text-center group">
              <div className="flex justify-center mb-3">
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl group-hover:border-emerald-400/40 transition-all">
                  <Icon className="w-6 h-6 text-emerald-400" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-white mb-1">{value}</div>
              <div className="text-gray-400 text-sm">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">How It Works</h2>
          <p className="text-gray-400 text-lg">Simple. Transparent. Rewarding.</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Subscribe', desc: 'Choose monthly or yearly plan. Secure payment via Stripe.' },
            { step: '02', title: 'Enter Scores', desc: 'Log your last 5 Stableford scores (1–45). Newest replaces oldest.' },
            { step: '03', title: 'Choose Charity', desc: 'Pick a cause you care about. 10% goes directly to them.' },
            { step: '04', title: 'Win Prizes', desc: 'Monthly draw. Match 5, 4, or 3 numbers to win your tier.' },
          ].map(({ step, title, desc }) => (
            <div key={step} className="relative group">
              <div className="p-6 bg-gray-900/50 border border-gray-800 rounded-2xl hover:border-emerald-700/50 transition-all">
                <div className="text-5xl font-extrabold text-emerald-500/20 group-hover:text-emerald-500/30 transition-colors mb-4">{step}</div>
                <h3 className="text-white font-bold text-xl mb-2">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-gray-950/50 border-y border-gray-800/50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Platform Features</h2>
            <p className="text-gray-400 text-lg">Everything you need to play, win, and give.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-5 p-6 bg-gray-900/60 border border-gray-800 rounded-2xl hover:border-emerald-700/50 transition-all group">
                <div className="flex-shrink-0 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl h-fit group-hover:border-emerald-400/40 transition-all">
                  <Icon className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 text-center max-w-4xl mx-auto px-6">
        <div className="p-12 bg-gradient-to-br from-emerald-900/30 to-emerald-800/10 border border-emerald-700/30 rounded-3xl">
          <Trophy className="w-16 h-16 text-amber-400 mx-auto mb-6" />
          <h2 className="text-4xl font-bold text-white mb-4">Ready to Join?</h2>
          <p className="text-gray-400 text-lg mb-8">
            Subscribe today and be part of the monthly draw. Your game. Your charity. Your win.
          </p>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 px-8 py-4 bg-amber-500 text-black font-bold rounded-xl hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/30 text-lg"
          >
            <Star className="w-5 h-5" />
            View Subscription Plans
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 text-center text-gray-500 text-sm">
        <p>© 2026 GolfCharity · Built for Digital Heroes Assignment · digitalheroes.co.in</p>
      </footer>
    </div>
  );
}
