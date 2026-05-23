import React, { useState, useEffect } from 'react';

const SettingsPage = ({ currentUser, theme, onUpdateSettings, onChangeTheme, onBackToChat, rememberMe, onToggleRememberMe }) => {
  const [username, setUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (currentUser) {
      setUsername(currentUser.username);
    }
  }, [currentUser]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdateSettings(username, currentPassword, newPassword, confirmPassword);
    
    // Clear passwords
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={onBackToChat}
          className="md:hidden flex items-center justify-center p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 hover:bg-slate-200 dark:bg-stitch-dark-surface dark:hover:bg-slate-800 text-slate-800 dark:text-white transition-all text-xs font-semibold gap-1"
        >
          ← Back
        </button>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Settings</h2>
      </div>

      {/* Form panel */}
      <div className="max-w-xl w-full bg-white dark:bg-stitch-dark-surface border border-slate-200/50 dark:border-white/5 rounded-2xl p-6 shadow-md">
        <h3 className="text-sm font-bold mb-4 text-slate-700 dark:text-slate-200">Profile Settings</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Username</label>
            <input
              type="text"
              className="stitch-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Current Password</label>
            <input
              type="password"
              className="stitch-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">New Password (leave blank to keep current)</label>
            <input
              type="password"
              className="stitch-input"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Confirm New Password</label>
            <input
              type="password"
              className="stitch-input"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 mt-4 rounded-xl text-white font-semibold text-sm bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 hover:shadow-lg hover:shadow-purple-500/20 active:scale-[0.98] transition-all duration-200"
          >
            Save Changes
          </button>
        </form>

        {/* Theme setting */}
        <div className="theme-settings mt-6 pt-6 border-t border-slate-200/50 dark:border-white/5">
          <h3 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 text-left">Theme</h3>
          <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-[#0c0d12] border border-slate-200/50 dark:border-white/5 rounded-xl">
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 dark:text-white">Dark Mode</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">Enjoy a premium, eye-friendly layout</span>
            </div>
            <div className="relative inline-flex items-center cursor-not-allowed">
              <input
                type="checkbox"
                checked={true}
                disabled={true}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-purple-600 rounded-full after:content-[''] after:absolute after:top-[2px] after:left-[18px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
            </div>
          </div>
        </div>

        {/* Session Preferences */}
        <div className="session-settings mt-5 pt-5 border-t border-slate-200/50 dark:border-white/5">
          <h3 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 text-left">Session Preferences</h3>
          <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-[#0c0d12] border border-slate-200/50 dark:border-white/5 rounded-xl">
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 dark:text-white">Remember my account</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">Stay logged in after closing the browser</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => onToggleRememberMe(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-300 dark:bg-white/10 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
            </label>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SettingsPage;
