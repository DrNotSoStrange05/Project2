import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MessageSquare, ShieldCheck, Zap, BarChart2, Globe } from 'lucide-react';

const LandingPage: React.FC = () => {
  return (
    <div className="flex flex-col space-y-24 py-8">
      {/* Premium Hero Section with Glowing Gradients */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 border border-slate-800/80 px-6 py-20 text-center shadow-2xl md:px-12 md:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.12),transparent_40%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(217,70,239,0.12),transparent_40%)]" />
        
        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center space-x-2 rounded-full bg-indigo-500/10 px-3 py-1 text-sm font-semibold text-indigo-400 border border-indigo-500/20">
            <Zap size={14} className="animate-pulse" />
            <span>Next-Generation Freelancing</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-none">
            Where Top Tech Talent Meets{' '}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
              Frictionless Escrow
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Post projects, review bids, fund secure milestones with Stripe manual capture, and collaborate in real-time using Catalyst WebSockets.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:scale-105"
            >
              Post a Project
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-bold rounded-xl border border-slate-800 transition-all duration-300 hover:scale-105"
            >
              Browse Open Work
            </Link>
          </div>
        </div>
      </div>

      {/* Feature grid */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-extrabold text-white">Full-Suite Platform Capabilities</h2>
          <p className="text-slate-400">Everything you need to complete high-value projects with trust and transparency.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="group relative bg-slate-950 border border-slate-800 p-8 rounded-2xl transition-all duration-350 hover:border-slate-750 hover:shadow-xl hover:shadow-violet-900/5">
            <div className="w-12 h-12 bg-violet-500/10 text-violet-400 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Briefcase size={24} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Projects Management</h3>
            <p className="text-slate-450 text-sm leading-relaxed">
              Post detailed specs, filter by skills/budget, and manage active deliverables using our advanced dashboard mechanics.
            </p>
          </div>

          {/* Card 2 */}
          <div className="group relative bg-slate-950 border border-slate-800 p-8 rounded-2xl transition-all duration-350 hover:border-slate-750 hover:shadow-xl hover:shadow-fuchsia-900/5">
            <div className="w-12 h-12 bg-fuchsia-500/10 text-fuchsia-400 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <MessageSquare size={24} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">WebSocket Chat Engine</h3>
            <p className="text-slate-450 text-sm leading-relaxed">
              Communicate instantly with real-time room routing. Exchange project specifics and sync milestones live.
            </p>
          </div>

          {/* Card 3 */}
          <div className="group relative bg-slate-950 border border-slate-800 p-8 rounded-2xl transition-all duration-350 hover:border-slate-750 hover:shadow-xl hover:shadow-indigo-900/5">
            <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Stripe Escrow Payments</h3>
            <p className="text-slate-450 text-sm leading-relaxed">
              Client funds are held in secure escrow using Stripe's manual capture protocol, released only when deliverables are approved.
            </p>
          </div>
        </div>
      </div>

      {/* Trust & Activity Tickers */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 bg-slate-950 border border-slate-800/60 p-8 rounded-2xl text-center">
        <div className="space-y-1">
          <p className="text-3xl font-black text-white">$12.4M+</p>
          <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Escrow Funded</p>
        </div>
        <div className="space-y-1">
          <p className="text-3xl font-black text-white">48,000+</p>
          <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Bids Submitted</p>
        </div>
        <div className="space-y-1">
          <p className="text-3xl font-black text-white">99.8%</p>
          <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">SLA Success Rate</p>
        </div>
        <div className="space-y-1">
          <p className="text-3xl font-black text-white">12 ms</p>
          <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Socket Latency</p>
        </div>
      </div>

      {/* Call to Action Banner */}
      <div className="bg-gradient-to-r from-violet-950 via-slate-950 to-indigo-950 border border-slate-800 p-12 rounded-3xl flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl">
        <div className="space-y-3 text-center md:text-left">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Ready to hire or build?</h2>
          <p className="text-slate-400 max-w-xl">
            Register your secure profile in under 2 minutes. Select your role as Client, Freelancer, or explore analytics.
          </p>
        </div>
        <Link
          to="/login"
          className="w-full md:w-auto text-center px-8 py-4 bg-white hover:bg-slate-100 text-slate-950 font-bold rounded-xl transition-all duration-200"
        >
          Create Free Account
        </Link>
      </div>
    </div>
  );
};

export default LandingPage;