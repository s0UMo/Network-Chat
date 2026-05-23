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
    <div id="hero-page" className="min-h-screen flex flex-col items-center justify-center p-6 w-full h-full stitch-bg overflow-y-auto">
      <div className="max-w-md w-full text-center mb-8 animate-fade-in">
        {/* Cyber-Luminous Logo Header */}
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-tr from-cyber-secondary-container to-cyber-primary-container mb-4 shadow-lg glow-primary">
          <span className="text-white text-2xl font-black tracking-tight font-sans">N</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-cyber-secondary-container to-cyber-primary bg-clip-text text-transparent font-sans">
          Network Chat
        </h1>
        <p className="text-cyber-on-surface-variant mt-2 font-medium font-body-md">
          Connect securely on your local network
        </p>
      </div>

      <div className="max-w-md w-full glass-panel rounded-xl p-8 relative overflow-hidden animate-slide-up">
        
        {/* Glow blobs in corner */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyber-primary/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-cyber-secondary-container/10 rounded-full blur-2xl pointer-events-none" />

        {/* Login Form */}
        {activeForm === 'login' && (
          <div id="login-form" className="w-full">
            <h2 className="text-2xl font-bold mb-6 text-cyber-on-surface text-left font-sans">Login</h2>
            <form id="login" onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5 text-left">
                <label className="font-label-caps text-cyber-on-surface-variant block">Username</label>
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
              <div className="space-y-1.5 text-left">
                <label className="font-label-caps text-cyber-on-surface-variant block">Password</label>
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
                <label className="flex items-center gap-2 cursor-pointer select-none font-status-text text-cyber-on-surface-variant font-medium">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => onToggleRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-cyber-outline-variant text-cyber-primary bg-[#060e20] focus:ring-cyber-primary/20"
                  />
                  <span>Remember my account</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 rounded font-bold text-sm bg-gradient-to-r from-cyber-secondary-container to-cyber-primary-container text-cyber-on-secondary-container hover:opacity-90 active:scale-[0.98] transition-all duration-200 glow-primary"
              >
                Login
              </button>
              <p className="text-xs text-center text-cyber-on-surface-variant mt-4 font-medium font-body-md">
                Don't have an account?{' '}
                <button
                  type="button"
                  id="show-register"
                  onClick={() => setActiveForm('register')}
                  className="text-cyber-primary hover:underline font-bold"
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
            <h2 className="text-2xl font-bold mb-6 text-cyber-on-surface text-left font-sans">Register</h2>
            <form id="register" onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="space-y-1.5 text-left">
                <label className="font-label-caps text-cyber-on-surface-variant block">Username</label>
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
              <div className="space-y-1.5 text-left">
                <label className="font-label-caps text-cyber-on-surface-variant block">Password</label>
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
              <div className="space-y-1.5 text-left">
                <label className="font-label-caps text-cyber-on-surface-variant block">Confirm Password</label>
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
                <label className="flex items-center gap-2 cursor-pointer select-none font-status-text text-cyber-on-surface-variant font-medium">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => onToggleRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-cyber-outline-variant text-cyber-primary bg-[#060e20] focus:ring-cyber-primary/20"
                  />
                  <span>Remember my account</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 rounded font-bold text-sm bg-gradient-to-r from-cyber-secondary-container to-cyber-primary-container text-cyber-on-secondary-container hover:opacity-90 active:scale-[0.98] transition-all duration-200 glow-primary"
              >
                Register
              </button>
              <p className="text-xs text-center text-cyber-on-surface-variant mt-4 font-medium font-body-md">
                Already have an account?{' '}
                <button
                  type="button"
                  id="show-login"
                  onClick={() => setActiveForm('login')}
                  className="text-cyber-primary hover:underline font-bold"
                >
                  Login
                </button>
              </p>
            </form>
          </div>
        )}

        {/* Dynamic connection indicator badge inside form */}
        <div className="mt-6 pt-4 border-t border-cyber-outline-variant flex items-center justify-between text-xs text-cyber-on-surface-variant font-medium">
          <span className="font-status-text">Connection Status:</span>
          {isConnected ? (
            <span className="flex items-center gap-1.5 text-cyber-tertiary font-bold font-mono text-[11px] tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-cyber-tertiary animate-pulse glow-tertiary" /> Network Mode
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-cyber-error font-bold font-mono text-[11px] tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-cyber-error" /> Local Offline Mode
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeroPage;
