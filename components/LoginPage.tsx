import React, { useState } from 'react';
import { ArrowRight, Lock, Github, Sparkles } from 'lucide-react';

interface LoginPageProps {
  onLogin: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  return (
    <div className="relative w-full h-screen font-sans overflow-hidden flex items-center justify-center bg-[#e8e4df]">
      
      {/* Image Background */}
      <img 
        src="https://img.freepik.com/free-vector/four-girls-monochrome-anime_603843-62.jpg?t=st=1772829521~exp=1772833121~hmac=18a718ed6274f31ff4a6ab30d0633c1437916ce2e883cc3ea753f4aebf331e7b&w=2000"
        alt="Background"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover z-0"
      />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-md flex flex-col items-center justify-center p-6 h-full">
        
        {/* Login Card */}
        <div className="bg-[#e8e4df]/60 backdrop-blur-2xl rounded-[32px] p-8 w-full border border-white/40 shadow-2xl flex flex-col relative overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-center mb-12">
            <span className="text-gray-800 font-medium text-sm">Manga Builder</span>
            <button onClick={() => setIsSignUp(!isSignUp)} className="text-gray-800 font-medium text-sm hover:text-black transition-colors">
              {isSignUp ? 'Log in' : 'Sign up'}
            </button>
          </div>

          {/* Title & Social */}
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-light text-gray-900">{isSignUp ? 'Sign up' : 'Log in'}</h1>
            <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-400/30 bg-white/20 hover:bg-white/40 transition-colors text-xs font-medium text-gray-800">
              <Github size={14} />
              Github
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 flex flex-col">
            <div className="relative">
              <div className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/60 rounded-full flex items-center justify-center text-gray-600">
                <span className="text-sm font-medium">@</span>
              </div>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/30 border border-white/40 rounded-full py-4 pl-14 pr-6 text-gray-800 placeholder:text-gray-800 focus:outline-none focus:bg-white/50 transition-all text-sm font-medium"
                placeholder="e-mail address"
                required
              />
            </div>

            <div className="relative">
              <div className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/60 rounded-full flex items-center justify-center text-gray-600">
                <Lock size={14} />
              </div>
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/30 border border-white/40 rounded-full py-4 pl-14 pr-24 text-gray-800 placeholder:text-gray-800 focus:outline-none focus:bg-white/50 transition-all text-sm font-medium"
                placeholder="password"
                required
              />
              <button 
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-white hover:bg-gray-50 rounded-full text-xs font-medium text-gray-800 transition-colors shadow-sm"
              >
                I forgot
              </button>
            </div>

            <div className="mt-8 pt-6 flex justify-between items-end">
              <p className="text-[9px] text-gray-600 max-w-[200px] leading-relaxed">
                For use by creators only (18 years of age and older). Keep out of reach of art block. In case of accidental masterpiece contact our <a href="#" className="underline">hotline</a>.
                <br/><br/>
                Please create responsibly!
              </p>
              <button 
                type="submit"
                className="flex items-center gap-3 bg-[#1a1a1a] text-white pl-5 pr-2 py-2 rounded-full hover:bg-black transition-colors shadow-xl"
              >
                <span className="text-sm font-medium">Join in</span>
                <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">
                  <ArrowRight size={14} />
                </div>
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};
