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
    <div id="chat-page" className="flex h-[100dvh] w-screen bg-[#07080a] text-slate-100 overflow-hidden font-sans select-none relative">
      
      {/* COLUMN 1: LEFT NAVIGATION MENU (SHRUNK TO ICONS ONLY) */}
      <aside className="w-16 bg-[#0c0d12]/95 border-r border-slate-200/5 dark:border-white/5 flex flex-col items-center py-5 px-2.5 justify-between z-20 shrink-0">
        <div className="flex flex-col gap-6 items-center w-full">
          
          {/* User Profile Section */}
          <div className="flex items-center justify-center py-2">
            <div className="relative shrink-0">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-extrabold text-white ${getAvatarColor(currentUser?.username)} shadow-md`} title={currentUser?.username}>
                {currentUserInitial}
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#0c0d12]" />
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col items-center gap-3 w-full">
            {/* Home Tab */}
            <button
              onClick={() => { setActiveTab('chat'); setIsUsersListOpen(false); }}
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all relative ${
                activeTab === 'chat'
                  ? 'bg-slate-200/10 dark:bg-white/5 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title="Home"
            >
              {activeTab === 'chat' && (
                <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-md bg-[#5e6ad2]" />
              )}
              <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </button>

            {/* Settings Tab */}
            <button
              onClick={() => { setActiveTab('settings'); setIsUsersListOpen(false); }}
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all relative ${
                activeTab === 'settings'
                  ? 'bg-slate-200/10 dark:bg-white/5 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title="Settings"
            >
              {activeTab === 'settings' && (
                <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-md bg-[#5e6ad2]" />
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
            className="w-11 h-11 rounded-xl flex items-center justify-center text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all"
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

      {/* COLUMN 2: MIDDLE ONLINE USERS SIDEBAR */}
      <section className={`
        ${isUsersListOpen ? 'flex animate-slide-in-left' : 'hidden'} 
        md:flex 
        w-64 md:w-72 bg-[#13141f]/95 border-r border-slate-200/5 dark:border-white/5 flex-col py-5 px-4 shrink-0 z-20
        absolute md:static top-0 bottom-0 left-16 md:left-auto
        shadow-2xl md:shadow-none h-full
      `}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-extrabold text-white">Online Users</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-slate-200/15 dark:bg-white/5 px-2.5 py-0.5 rounded-full font-bold text-slate-400">
              {onlineUsers.size}
            </span>
            {/* Mobile close button */}
            <button
              onClick={() => setIsUsersListOpen(false)}
              className="md:hidden text-slate-400 hover:text-white p-1 transition-all"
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
                className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all duration-200 ${
                  isMe
                    ? 'bg-blue-500/10 border-blue-500/20 text-white'
                    : 'bg-transparent border-transparent hover:bg-slate-200/5 dark:hover:bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                <div className="relative shrink-0">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white ${getAvatarColor(username)} shadow-sm`}>
                    {initial}
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#13141f]" />
                </div>
                <div className="flex flex-col text-left overflow-hidden">
                  <span className="text-xs font-bold truncate">
                    {username}
                    {isMe && <span className="text-[10px] font-normal opacity-70 ml-1">(You)</span>}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold truncate mt-0.5">
                    {isMe ? 'Active now' : 'Online'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* COLUMN 3: RIGHT MAIN CONTENT AREA */}
      <section className="flex-1 flex flex-col h-full bg-[#171822]/95 relative overflow-hidden">
        
        {activeTab === 'chat' ? (
          <>
            {/* Dynamic Chat view */}
            <header className="h-16 border-b border-slate-200/5 dark:border-white/5 flex items-center justify-between px-4 md:px-6 shrink-0 z-10 bg-[#171822]">
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-2">
                  {/* Mobile active users list toggle button */}
                  <button
                    onClick={() => setIsUsersListOpen(!isUsersListOpen)}
                    className="md:hidden flex items-center justify-center p-1.5 rounded-lg bg-slate-200/10 hover:bg-slate-200/20 text-slate-300 hover:text-white transition-all"
                    title="Toggle active users list"
                  >
                    <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </button>
                  <h2 className="text-sm font-extrabold text-white">General Network Chat</h2>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 font-semibold mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Active now</span>
                  <span className="text-slate-500 dark:text-slate-400 font-normal ml-1">
                    ({isConnected ? 'Network Mode' : 'Local Offline Mode'})
                  </span>
                </div>
              </div>

              {/* Reset Chat Button for Admins */}
              {currentUser?.isAdmin && (
                <button
                  type="button"
                  onClick={handleResetChatClick}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-600 hover:text-white hover:border-transparent text-[11px] font-extrabold transition-all active:scale-[0.95] duration-200 flex items-center gap-1.5 shadow-lg shadow-rose-950/20"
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
                  <div className="w-12 h-12 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mb-3 text-lg">
                    💬
                  </div>
                  <h4 className="text-sm font-bold text-white">Start the conversation</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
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
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1 px-1.5">
                          {message.username}
                        </span>
                      )}

                      {/* Chat bubble matches Indigo own and Slate other bubbles from reference UI */}
                      <div
                        className={`px-4 py-2.5 text-xs font-medium leading-relaxed break-all shadow-md select-text ${
                          isMe
                            ? 'bg-[#2b3054] text-slate-100 rounded-2xl rounded-tr-none'
                            : 'bg-[#1b1d28] border border-slate-200/5 dark:border-white/5 text-slate-200 rounded-2xl rounded-tl-none'
                        }`}
                      >
                        <div 
                          className="markdown-content"
                          dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }}
                        />
                      </div>

                      {/* Timestamp underneath bubble */}
                      <div className="flex items-center gap-1 mt-1 px-1 text-[9px] font-bold text-slate-500 dark:text-slate-500">
                        <span>{formatTime(message.timestamp)}</span>
                        {isMe && (
                          <span className="text-[#454a7c]" title="Sent and read">✓✓</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input area matching reference UI style */}
            <div className="p-4 bg-[#171822] border-t border-slate-200/5 dark:border-white/5">
              <form onSubmit={handleFormSubmit} className="flex gap-3.5 items-center max-w-5xl mx-auto w-full">

                <div className="flex-1 relative">
                  <textarea
                    id="message-input"
                    rows="1"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Type a message..."
                    className="w-full pl-4 pr-4 py-3 rounded-xl outline-none text-xs resize-none overflow-y-auto max-h-24 transition-all border border-transparent bg-[#0c0d12] text-slate-200 placeholder-slate-500 focus:border-[#5e6ad2]/40"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="w-10 h-10 rounded-xl bg-[#5e6ad2] hover:bg-[#4d5ac4] flex items-center justify-center transition-all shrink-0 disabled:opacity-40 disabled:pointer-events-none active:scale-[0.95]"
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
