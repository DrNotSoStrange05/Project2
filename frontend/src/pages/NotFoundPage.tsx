import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowLeft } from 'lucide-react';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center space-y-6 px-4">
      <div className="w-20 h-20 bg-rose-500/10 text-rose-400 rounded-full flex items-center justify-center animate-bounce">
        <HelpCircle size={48} />
      </div>
      
      <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-none">
        404 - Page Not Found
      </h1>
      
      <p className="text-slate-450 max-w-md mx-auto text-sm sm:text-base leading-relaxed">
        The link you followed might be broken, or the page may have been removed. Let's get you back on track.
      </p>

      <div className="pt-4">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/10 transition hover:scale-105"
        >
          <ArrowLeft size={16} />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
