import React, { useState, useEffect, useRef } from 'react';
import { marked } from 'marked';
import SettingsPage from './SettingsPage';

// Configure marked options
marked.setOptions({
  gfm: true,
  breaks: true,
  silent: true
});

const renderMarkdown = (text = '') => {
  if (!text) return '';
  // Escape raw HTML tags to prevent XSS
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
    
  return marked.parse(escaped);
};

// Helper to get a unique colored background for avatars based on username
const getAvatarColor = (name = '') => {
  const colors = [
    'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 
    'bg-emerald-500', 'bg-teal-500', 'bg-rose-500', 'bg-amber-500'
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

const ChatPage = ({
  currentUser,
  messages,
  onlineUsers,
  isConnected,
  theme,
  onLogout,
  onUpdateSettings,
  onChangeTheme,
  onSendMessage,
  onResetChat,
  activeTab,
  setActiveTab,
  rememberMe,
  onToggleRememberMe
}) => {
  const [inputValue, setInputValue] = useState('');
  const messagesContainerRef = useRef(null);
  const isUserScrollingUp = useRef(false);
  const scrollTimeoutRef = useRef(null);
  const [isUsersListOpen, setIsUsersListOpen] = useState(false);

  const handleResetChatClick = () => {
    if (window.confirm("Are you sure you want to reset the entire chat log? This will delete all messages for everyone.")) {
      onResetChat();
    }
  };

  // Auto-scroll logic
  const scrollToBottom = () => {
    const container = messagesContainerRef.current;
    if (container && !isUserScrollingUp.current) {
      container.scrollTop = container.scrollHeight;
    }
  };

  useEffect(() => {
    if (activeTab === 'chat') {
      scrollToBottom();
    }
  }, [messages, activeTab]);

  const handleScroll = () => {
    const container = messagesContainerRef.current;
    if (!container) return;
    
    const isAtBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 15;
    isUserScrollingUp.current = !isAtBottom;
    
    if (!isAtBottom) {
      clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = setTimeout(() => {
        isUserScrollingUp.current = false;
      }, 4000);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    onSendMessage(inputValue.trim());
    setInputValue('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleFormSubmit(e);
    }
  };

  const formatTime = (isoString) => {
    try {
      return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  // Sort users alphabetically, with current user first
  const sortedUsers = Array.from(onlineUsers).sort((a, b) => {
    if (currentUser && a === currentUser.username) return -1;
    if (currentUser && b === currentUser.username) return 1;
    return a.localeCompare(b);
  });

  const currentUserInitial = currentUser?.username ? currentUser.username[0].toUpperCase() : 'U';

  return (
    <div id="chat-page" className="flex h-[100dvh] w-screen bg-cyber-bg text-cyber-on-surface overflow-hidden font-sans select-none relative">
      
      {/* COLUMN 1: LEFT NAVIGATION MENU (SLIM GLASS RAIL - 72px) */}
      <aside className="w-[72px] bg-cyber-surface-low/80 backdrop-blur-xl border-r border-white/5 flex flex-col items-center py-5 px-2.5 justify-between z-20 shrink-0">
        <div className="flex flex-col gap-6 items-center w-full">
          
          {/* User Profile Section */}
          <div className="flex items-center justify-center py-2">
            <div className="relative shrink-0">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-extrabold text-white ${getAvatarColor(currentUser?.username)} border-2 border-cyber-tertiary glow-tertiary`} title={currentUser?.username}>
                {currentUserInitial}
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-cyber-tertiary border-2 border-cyber-surface-low glow-tertiary" />
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col items-center gap-3 w-full">
            {/* Home Tab */}
            <button
              onClick={() => { setActiveTab('chat'); setIsUsersListOpen(false); }}
              className={`w-11 h-11 rounded flex items-center justify-center transition-all relative ${
                activeTab === 'chat'
                  ? 'bg-cyber-surface-container text-cyber-primary filter drop-shadow-[0_0_6px_rgba(208,188,255,0.4)]'
                  : 'text-cyber-on-surface-variant hover:text-cyber-on-surface hover:bg-cyber-surface-container-low'
              }`}
              title="Home"
            >
              {activeTab === 'chat' && (
                <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-md bg-cyber-primary" />
              )}
              <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </button>

            {/* Settings Tab */}
            <button
              onClick={() => { setActiveTab('settings'); setIsUsersListOpen(false); }}
              className={`w-11 h-11 rounded flex items-center justify-center transition-all relative ${
                activeTab === 'settings'
                  ? 'bg-cyber-surface-container text-cyber-primary filter drop-shadow-[0_0_6px_rgba(208,188,255,0.4)]'
                  : 'text-cyber-on-surface-variant hover:text-cyber-on-surface hover:bg-cyber-surface-container-low'
              }`}
              title="Settings"
            >
              {activeTab === 'settings' && (
                <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-md bg-cyber-primary" />
              )}
              <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </nav>
        </div>

        {/* Bottom Actions - Logout */}
        <div className="flex items-center justify-center w-full">
          <button
            onClick={onLogout}
            className="w-11 h-11 rounded flex items-center justify-center text-cyber-error hover:bg-cyber-error/10 hover:text-cyber-error transition-all"
            title="Logout"
          >
            <svg className="w-5.5 h-5.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </aside>

      {/* Backdrop overlay for mobile active users drawer */}
      {isUsersListOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-10 md:hidden animate-fade-in"
          onClick={() => setIsUsersListOpen(false)}
        />
      )}

      {/* COLUMN 2: MIDDLE ONLINE USERS SIDEBAR (280px) */}
      <section className={`
        ${isUsersListOpen ? 'flex animate-slide-in-left' : 'hidden'} 
        md:flex 
        w-64 md:w-[280px] bg-cyber-surface-container/95 border-r border-white/5 flex-col py-5 px-4 shrink-0 z-20
        absolute md:static top-0 bottom-0 left-[72px] md:left-auto
        shadow-2xl md:shadow-none h-full
      `}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-cyber-on-surface font-sans uppercase tracking-wider">Online Users</h3>
          <div className="flex items-center gap-2">
            <span className="font-label-caps bg-cyber-surface-container-high px-2 py-0.5 rounded font-bold text-cyber-on-surface-variant">
              {onlineUsers.size}
            </span>
            {/* Mobile close button */}
            <button
              onClick={() => setIsUsersListOpen(false)}
              className="md:hidden text-cyber-on-surface-variant hover:text-cyber-on-surface p-1 transition-all"
              title="Close active users list"
            >
              <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Users List mapping */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
          {sortedUsers.map((username) => {
            const isMe = currentUser && username === currentUser.username;
            const initial = username ? username[0].toUpperCase() : 'U';
            return (
              <div
                key={username}
                className={`flex items-center gap-3 p-2.5 rounded border transition-all duration-200 ${
                  isMe
                    ? 'bg-cyber-primary-container/10 border-cyber-primary-container/20 text-cyber-on-surface'
                    : 'bg-transparent border-transparent hover:bg-cyber-surface-container-high text-cyber-on-surface-variant hover:text-cyber-on-surface'
                }`}
              >
                <div className="relative shrink-0">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white ${getAvatarColor(username)} border-2 border-cyber-tertiary glow-tertiary`}>
                    {initial}
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-cyber-tertiary border-2 border-cyber-surface-container glow-tertiary animate-pulse" />
                </div>
                <div className="flex flex-col text-left overflow-hidden">
                  <span className="text-xs font-bold truncate font-sans">
                    {username}
                    {isMe && <span className="font-mono text-[10px] text-cyber-primary ml-1">(You)</span>}
                  </span>
                  <span className="font-status-text text-cyber-on-surface-variant truncate mt-0.5">
                    {isMe ? 'Active now' : 'Online'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* COLUMN 3: RIGHT MAIN CONTENT AREA */}
      <section className="flex-1 flex flex-col h-full bg-cyber-bg relative overflow-hidden">
        
        {activeTab === 'chat' ? (
          <>
            {/* Dynamic Chat view */}
            <header className="h-16 border-b border-white/5 flex items-center justify-between px-4 md:px-6 shrink-0 z-10 bg-cyber-surface-container/90 backdrop-blur-md">
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-2">
                  {/* Mobile active users list toggle button */}
                  <button
                    onClick={() => setIsUsersListOpen(!isUsersListOpen)}
                    className="md:hidden flex items-center justify-center p-1.5 rounded bg-cyber-surface-container-high hover:bg-cyber-surface-bright text-cyber-on-surface-variant hover:text-cyber-on-surface transition-all"
                    title="Toggle active users list"
                  >
                    <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </button>
                  <h2 className="text-sm font-extrabold text-cyber-on-surface font-sans">General Network Chat</h2>
                </div>
                <div className="flex items-center gap-1.5 font-status-text text-cyber-tertiary mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyber-tertiary animate-pulse glow-tertiary" />
                  <span className="font-bold">Active now</span>
                  <span className="font-mono text-cyber-on-surface-variant text-[11px] font-normal ml-1">
                    ({isConnected ? 'Network Mode' : 'Local Offline Mode'})
                  </span>
                </div>
              </div>

              {/* Reset Chat Button for Admins */}
              {currentUser?.isAdmin && (
                <button
                  type="button"
                  onClick={handleResetChatClick}
                  className="px-3 py-1.5 rounded bg-cyber-error-container/20 border border-cyber-error/30 text-cyber-error hover:bg-cyber-error hover:text-cyber-on-error hover:border-transparent text-[11px] font-extrabold transition-all active:scale-[0.95] duration-200 flex items-center gap-1.5 shadow-lg shadow-black/20 font-sans"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Reset Chat</span>
                </button>
              )}
            </header>

            {/* Messages stream */}
            <div
              ref={messagesContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto px-6 py-6 space-y-4"
            >
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto opacity-75 animate-fade-in">
                  <div className="w-12 h-12 rounded-full bg-cyber-primary/10 text-cyber-primary flex items-center justify-center mb-3 text-lg glow-primary">
                    💬
                  </div>
                  <h4 className="text-sm font-bold text-cyber-on-surface font-sans">Start the conversation</h4>
                  <p className="text-xs text-cyber-on-surface-variant mt-1 leading-relaxed font-body-md">
                    All users on the network are connected to this general chat room. Send a message to begin!
                  </p>
                </div>
              ) : (
                messages.map((message) => {
                  const isMe = currentUser && message.userId === currentUser.id;
                  return (
                    <div
                      key={message.id}
                      className={`flex flex-col max-w-[70%] transition-all duration-200 ${
                        isMe ? 'ml-auto items-end animate-slide-up' : 'mr-auto items-start animate-fade-in'
                      }`}
                    >
                      {/* Message author bar */}
                      {!isMe && (
                        <span className="font-label-caps text-cyber-on-surface-variant mb-1 px-1.5">
                          {message.username}
                        </span>
                      )}

                      {/* Chat bubble matches gradients and surfaces */}
                      <div
                        className={`px-4 py-2.5 text-xs font-medium leading-relaxed break-all shadow-md select-text font-body-md ${
                          isMe
                            ? 'bg-gradient-to-r from-cyber-secondary-container to-cyber-primary-container text-white rounded-2xl rounded-tr-none glow-primary'
                            : 'bg-cyber-surface-container border border-white/5 text-cyber-on-surface rounded-2xl rounded-tl-none'
                        }`}
                      >
                        <div 
                          className="markdown-content"
                          dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }}
                        />
                      </div>

                      {/* Timestamp underneath bubble */}
                      <div className="flex items-center gap-1 mt-1 px-1 font-label-caps text-[9px] text-cyber-on-surface-variant/80">
                        <span>{formatTime(message.timestamp)}</span>
                        {isMe && (
                          <span className="text-cyber-secondary" title="Sent and read">✓✓</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input area matching style */}
            <div className="p-4 bg-cyber-surface-container/50 border-t border-white/5">
              <form onSubmit={handleFormSubmit} className="flex gap-3.5 items-center max-w-5xl mx-auto w-full">

                <div className="flex-1 relative">
                  <textarea
                    id="message-input"
                    rows="1"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Type a message..."
                    className="stitch-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="w-10 h-10 rounded bg-gradient-to-r from-cyber-secondary-container to-cyber-primary-container text-white flex items-center justify-center transition-all shrink-0 disabled:opacity-40 disabled:pointer-events-none active:scale-[0.95] glow-primary"
                >
                  <svg className="w-4 h-4 text-white transform rotate-45 -translate-x-0.5 translate-y-0.5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" />
                  </svg>
                </button>
              </form>
            </div>
          </>
        ) : (
          /* Inline Settings page content */
          <SettingsPage
            currentUser={currentUser}
            theme={theme}
            onUpdateSettings={onUpdateSettings}
            onChangeTheme={onChangeTheme}
            onBackToChat={() => setActiveTab('chat')}
            rememberMe={rememberMe}
            onToggleRememberMe={onToggleRememberMe}
          />
        )}
      </section>
    </div>
  );
};

export default ChatPage;
