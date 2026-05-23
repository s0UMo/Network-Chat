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
          className="md:hidden flex items-center justify-center p-2 rounded border border-cyber-outline bg-cyber-surface-container hover:bg-cyber-surface-container-high text-cyber-on-surface transition-all text-xs font-semibold gap-1"
        >
          ← Back
        </button>
        <h2 className="text-xl font-bold text-cyber-on-surface font-sans">Settings</h2>
      </div>

      {/* Form panel */}
      <div className="max-w-xl w-full glass-panel rounded-lg p-6 shadow-md border border-white/10">
        <h3 className="text-sm font-bold mb-4 text-cyber-on-surface font-sans">Profile Settings</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 text-left">
            <label className="font-label-caps text-cyber-on-surface-variant block">Username</label>
            <input
              type="text"
              className="stitch-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-1.5 text-left">
            <label className="font-label-caps text-cyber-on-surface-variant block">Current Password</label>
            <input
              type="password"
              className="stitch-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5 text-left">
            <label className="font-label-caps text-cyber-on-surface-variant block">New Password (leave blank to keep current)</label>
            <input
              type="password"
              className="stitch-input"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="space-y-1.5 text-left">
            <label className="font-label-caps text-cyber-on-surface-variant block">Confirm New Password</label>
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
            className="w-full py-3 mt-4 rounded font-bold text-sm bg-gradient-to-r from-cyber-secondary-container to-cyber-primary-container text-cyber-on-secondary-container hover:opacity-90 active:scale-[0.98] transition-all duration-200 glow-primary"
          >
            Save Changes
          </button>
        </form>

        {/* Theme setting */}
        <div className="theme-settings mt-6 pt-6 border-t border-cyber-outline-variant">
          <h3 className="font-label-caps text-cyber-on-surface-variant mb-3 text-left">Theme</h3>
          <div className="flex items-center justify-between p-3.5 bg-cyber-surface-container-lowest border border-white/5 rounded">
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-cyber-on-surface font-sans">Dark Mode</span>
              <span className="text-[10px] text-cyber-on-surface-variant mt-0.5 font-medium font-body-md">Enjoy a premium, eye-friendly layout</span>
            </div>
            <div className="relative inline-flex items-center cursor-not-allowed">
              <input
                type="checkbox"
                checked={true}
                disabled={true}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-cyber-primary-container rounded-full after:content-[''] after:absolute after:top-[2px] after:left-[18px] after:bg-cyber-on-primary-container after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
            </div>
          </div>
        </div>

        {/* Session Preferences */}
        <div className="session-settings mt-5 pt-5 border-t border-cyber-outline-variant">
          <h3 className="font-label-caps text-cyber-on-surface-variant mb-3 text-left">Session Preferences</h3>
          <div className="flex items-center justify-between p-3.5 bg-cyber-surface-container-lowest border border-white/5 rounded">
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-cyber-on-surface font-sans">Remember my account</span>
              <span className="text-[10px] text-cyber-on-surface-variant mt-0.5 font-medium font-body-md">Stay logged in after closing the browser</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => onToggleRememberMe(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-cyber-surface-highest rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyber-primary"></div>
            </label>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SettingsPage;
