import React from 'react';
import { Link } from '@tanstack/react-router';
import { HelpCircle, ArrowRight, MessageSquare, Award, Users } from 'lucide-react';

export const LandingComponent: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-black flex flex-col justify-between px-6 py-12 md:px-16 md:py-20">
      {/* Top logo */}
      <div className="flex items-center gap-2 font-bold text-xl text-black">
        <HelpCircle className="w-8 h-8 text-black" />
        <span>React & Web Dev FAQ</span>
      </div>

      {/* Main hero section */}
      <main className="max-w-3xl my-auto space-y-8 py-12">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none text-black">
          The Collaborative React & Web Dev FAQ Hub.
        </h1>
        <p className="text-base md:text-xl text-black font-medium leading-relaxed max-w-2xl">
          Ask questions, share code solutions, and learn together with your peers. A lightweight discussion platform built for web developers and React enthusiasts.
        </p>

        {/* Buttons / Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <Link
            to="/signup"
            className="flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-black font-bold py-3.5 px-8 rounded-full border-1.5 border-black transition-all text-sm"
          >
            <span>Create Developer Account</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="flex items-center justify-center bg-white hover:bg-slate-50 text-black font-bold py-3.5 px-8 rounded-full border-1.5 border-black transition-all text-sm"
          >
            <span>Sign In</span>
          </Link>
        </div>

        {/* Guest Browse link */}
        <div className="pt-2">
          <Link
            to="/feed"
            className="text-sm font-semibold hover:underline text-black flex items-center gap-1.5"
          >
            <span>Browse community feed as guest</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </main>

      {/* Footer features */}
      <footer className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 border-t border-slate-100">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-black">
            <MessageSquare className="w-4 h-4" />
            <span>Threaded Discussions</span>
          </div>
          <p className="text-xs text-black leading-relaxed">
            Participate in recursive visual Q&A threads with code syntax highlighting and markdown editor support.
          </p>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-black">
            <Award className="w-4 h-4" />
            <span>Reputation & Badges</span>
          </div>
          <p className="text-xs text-black leading-relaxed">
            Gain community reputation when peers upvote your solutions. Award badges for helpful contributions.
          </p>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-black">
            <Users className="w-4 h-4" />
            <span>AI Assistant Detection</span>
          </div>
          <p className="text-xs text-black leading-relaxed">
            Get real-time duplicate checks as you type, and use our AI clarification assistant to improve vagueness.
          </p>
        </div>
      </footer>
    </div>
  );
};
export default LandingComponent;
