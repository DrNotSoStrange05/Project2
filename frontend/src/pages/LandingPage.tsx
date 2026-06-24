import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Users, ShieldCheck } from 'lucide-react';

const LandingPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-12">
      <div className="text-center space-y-4 max-w-3xl">
        <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight">
          The Ultimate <span className="text-blue-600">Freelance Project</span> Marketplace
        </h1>
        <p className="text-xl text-gray-500">
          Connect with top talent, manage contracts, and scale your business effortlessly. Secure payments and real-time collaboration included.
        </p>
        <div className="pt-4 flex justify-center space-x-4">
          <Link to="/login" className="px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 md:text-lg">
            Find Work
          </Link>
          <Link to="/login" className="px-8 py-3 border border-transparent text-base font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 md:text-lg">
            Post a Project
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full mt-12">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 text-center">
          <div className="mx-auto w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
            <Briefcase size={24} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Post & Manage Projects</h3>
          <p className="mt-2 text-gray-500 text-sm">Easily create projects, review bids, and manage deliverables all in one place.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 text-center">
          <div className="mx-auto w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
            <Users size={24} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Real-Time Messaging</h3>
          <p className="mt-2 text-gray-500 text-sm">Communicate seamlessly with clients and freelancers through built-in WebSockets.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 text-center">
          <div className="mx-auto w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
            <ShieldCheck size={24} />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Secure Payments</h3>
          <p className="mt-2 text-gray-500 text-sm">Escrow payments via Stripe ensures that funds are safe until milestones are met.</p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;