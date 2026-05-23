import React, { useState } from 'react';

const HeroPage = ({ onLogin, onRegister, isConnected, rememberMe = true, onToggleRememberMe }) => {
  const [activeForm, setActiveForm] = useState('login'); // 'login' or 'register'
  
  // Login form state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Register form state
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    onLogin(loginUsername, loginPassword);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    onRegister(regUsername, regPassword, regConfirmPassword);
  };

  return (
    <div id="hero-page" className="min-height-screen flex flex-col items-center justify-center p-6 w-full h-full stitch-bg overflow-y-auto">
      <div className="max-w-md w-full text-center mb-8 animate-fade-in">
        {/* Futuristic Stitch Logo Header */}
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-500 via-purple-500 to-pink-500 mb-4 shadow-lg shadow-purple-500/20">
          <span className="text-white text-2xl font-black tracking-tight">C</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent dark:from-blue-400 dark:via-purple-400 dark:to-pink-400">
          Network Chat
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">
          Connect with users on your network
        </p>
      </div>

      <div className="max-w-md w-full glass-panel rounded-3xl p-8 shadow-2xl relative overflow-hidden animate-slide-up border border-slate-200/50 dark:border-white/10">
        
        {/* Glow blob in corner */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Login Form */}
        {activeForm === 'login' && (
          <div id="login-form" className="w-full">
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white text-left">Login</h2>
            <form id="login" onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Username</label>
                <input
                  type="text"
                  id="login-username"
                  className="stitch-input"
                  placeholder="Username"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1 text-left">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Password</label>
                <input
                  type="password"
                  id="login-password"
                  className="stitch-input"
                  placeholder="Password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
              
              {/* Remember my account checkbox */}
              <div className="flex items-center text-left pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-500 dark:text-slate-400 font-semibold">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => onToggleRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 dark:border-white/10 text-purple-600 bg-slate-100 dark:bg-[#0c0d12] focus:ring-purple-500/20"
                  />
                  <span>Remember my account</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 rounded-xl text-white font-semibold text-sm bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 hover:shadow-lg hover:shadow-purple-500/20 active:scale-[0.98] transition-all duration-200"
              >
                Login
              </button>
              <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-4 font-medium">
                Don't have an account?{' '}
                <button
                  type="button"
                  id="show-register"
                  onClick={() => setActiveForm('register')}
                  className="text-blue-500 hover:underline font-bold"
                >
                  Register
                </button>
              </p>
            </form>
          </div>
        )}

        {/* Register Form */}
        {activeForm === 'register' && (
          <div id="register-form" className="w-full">
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white text-left">Register</h2>
            <form id="register" onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Username</label>
                <input
                  type="text"
                  id="register-username"
                  className="stitch-input"
                  placeholder="Username"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1 text-left">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Password</label>
                <input
                  type="password"
                  id="register-password"
                  className="stitch-input"
                  placeholder="Password (min 6 chars)"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1 text-left">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Confirm Password</label>
                <input
                  type="password"
                  id="register-confirm-password"
                  className="stitch-input"
                  placeholder="Confirm Password"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  required
                />
              </div>
              
              {/* Remember my account checkbox */}
              <div className="flex items-center text-left pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-500 dark:text-slate-400 font-semibold">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => onToggleRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 dark:border-white/10 text-purple-600 bg-slate-100 dark:bg-[#0c0d12] focus:ring-purple-500/20"
                  />
                  <span>Remember my account</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 rounded-xl text-white font-semibold text-sm bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 hover:shadow-lg hover:shadow-purple-500/20 active:scale-[0.98] transition-all duration-200"
              >
                Register
              </button>
              <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-4 font-medium">
                Already have an account?{' '}
                <button
                  type="button"
                  id="show-login"
                  onClick={() => setActiveForm('login')}
                  className="text-blue-500 hover:underline font-bold"
                >
                  Login
                </button>
              </p>
            </form>
          </div>
        )}

        {/* Dynamic connection indicator badge inside form */}
        <div className="mt-6 pt-4 border-t border-slate-200/50 dark:border-white/5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
          <span>Connection Status:</span>
          {isConnected ? (
            <span className="flex items-center gap-1.5 text-emerald-500">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" /> Network Mode
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-amber-500">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Local Offline Mode
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeroPage;
