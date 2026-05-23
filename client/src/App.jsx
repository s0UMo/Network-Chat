import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import HeroPage from './components/HeroPage';
import ChatPage from './components/ChatPage';
import SettingsPage from './components/SettingsPage';
import Toast from './components/Toast';

// Detect Server URL
const detectServerUrl = () => {
  const envUrl = import.meta.env.VITE_BACKEND_URL;
  if (envUrl) return envUrl;

  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:3000';
  }
  return `http://${hostname}:3000`;
};

const App = () => {
  const [page, setPage] = useState('hero');
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('chatUsers');
    const parsed = saved ? JSON.parse(saved) : [];
    if (!parsed.some((u) => u.username === 'admin')) {
      parsed.push({
        id: 'admin-id',
        username: 'admin',
        password: 'admin123',
        createdAt: new Date().toISOString(),
        lastSeen: new Date().toISOString(),
        isAdmin: true
      });
      localStorage.setItem('chatUsers', JSON.stringify(parsed));
    }
    return parsed;
  });
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [isConnected, setIsConnected] = useState(false);
  const [theme, setTheme] = useState('dark'); // Force dark mode only
  const [rememberMe, setRememberMe] = useState(() => {
    const saved = localStorage.getItem('rememberMe');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [toasts, setToasts] = useState([]);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'settings'

  const socketRef = useRef(null);
  const currentUserRef = useRef(currentUser);
  const rememberMeRef = useRef(rememberMe);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  const serverUrl = detectServerUrl();

  // Keep rememberMeRef updated to prevent stale closures
  useEffect(() => {
    rememberMeRef.current = rememberMe;
  }, [rememberMe]);

  // Keep currentUserRef updated to prevent stale closures in event listeners
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  // Toast handler helper
  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Set page and theme classes on HTML element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Initial connection & socket listeners
  useEffect(() => {
    console.log('[Socket] Connection useEffect mounted');
    connectToServer();

    // Event listener for online/offline web API
    const handleOnline = () => {
      showToast('Internet connection restored', 'success');
      if (currentUserRef.current && socketRef.current?.connected) {
        socketRef.current.emit('get_online_users');
      }
    };

    const handleOffline = () => {
      showToast('Internet connection lost', 'warning');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Tab visibility handling (sync online user status)
    const handleVisibilityChange = () => {
      const user = currentUserRef.current;
      if (user) {
        if (document.hidden) {
          // Switch away from tab
          if (socketRef.current && socketRef.current.connected) {
            console.log('[Socket] Tab hidden, emitting user_logout');
            socketRef.current.emit('user_logout');
          } else {
            setOnlineUsers((prev) => {
              const updated = new Set(prev);
              updated.delete(user.username);
              return updated;
            });
          }
        } else {
          // Came back to tab
          if (socketRef.current && socketRef.current.connected) {
            console.log('[Socket] Tab visible, emitting user_login');
            socketRef.current.emit('user_login', {
              username: user.username,
              password: user.password
            });
          } else {
            setOnlineUsers((prev) => {
              const updated = new Set(prev);
              updated.add(user.username);
              return updated;
            });
            // Refresh messages locally
            const localMsgs = JSON.parse(localStorage.getItem('chatMessages') || '[]');
            setMessages(localMsgs);
          }
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      console.log('[Socket] Connection useEffect cleanup/unmount');
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  // Socket Connection setup
  const connectToServer = () => {
    console.log('[Socket] Connecting to server:', serverUrl);
    try {
      socketRef.current = io(serverUrl, {
        transports: ['websocket', 'polling'],
        timeout: 5000
      });

      socketRef.current.on('connect', () => {
        console.log('[Socket] Connected, ID:', socketRef.current.id);
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;
        showToast('Connected to network chat', 'success');

        // If user already logged in, login on server too
        const savedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          console.log('[Socket] Auto-logging in user on connect:', parsedUser.username);
          socketRef.current.emit('user_login', {
            username: parsedUser.username,
            password: parsedUser.password
          });
        }
      });

      socketRef.current.on('connect_error', (error) => {
        console.log('[Socket] Connection error:', error);
        fallbackToLocalMode();
      });

      socketRef.current.on('disconnect', (reason) => {
        console.log('[Socket] Disconnected. Reason:', reason);
        setIsConnected(false);
        showToast('Disconnected from server', 'warning');
        attemptReconnect();
      });

      setupSocketListeners();

    } catch (e) {
      console.error('[Socket] Connection error in try-catch:', e);
      fallbackToLocalMode();
    }
  };

  const attemptReconnect = () => {
    if (reconnectAttemptsRef.current < maxReconnectAttempts) {
      reconnectAttemptsRef.current++;
      setTimeout(() => {
        if (!socketRef.current?.connected) {
          connectToServer();
        }
      }, 3000 * reconnectAttemptsRef.current);
    }
  };

  const fallbackToLocalMode = () => {
    setIsConnected(false);
    // Load local messages and users
    const localMsgs = JSON.parse(localStorage.getItem('chatMessages') || '[]');
    const localUsers = JSON.parse(localStorage.getItem('chatUsers') || '[]');
    setMessages(localMsgs);
    setUsers(localUsers);

    // Update online users to include just self if logged in
    const savedUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setOnlineUsers(new Set([parsedUser.username]));
      setPage('chat');
    }
  };

  // Bind server events
  const setupSocketListeners = () => {
    const socket = socketRef.current;
    if (!socket) return;

    socket.on('message_received', (message) => {
      setMessages((prev) => {
        // Prevent duplicate appending
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });

      if (currentUserRef.current && message.userId !== currentUserRef.current.id) {
        showToast(`New message from ${message.username}`, 'success');
      }
    });

    socket.on('online_users', (usersList) => {
      const usernames = new Set(usersList.map((u) => u.username));
      setOnlineUsers(usernames);
    });

    socket.on('message_history', (recentMessages) => {
      setMessages(recentMessages);
      showToast(`Loaded ${recentMessages.length} messages from server`, 'success');
    });

    socket.on('chat_reset', () => {
      setMessages([]);
      localStorage.setItem('chatMessages', JSON.stringify([]));
      showToast('The chat log has been reset by the administrator', 'warning');
    });

    socket.on('auth_response', (response) => {
      if (response.success) {
        setCurrentUser(response.user);
        if (rememberMeRef.current) {
          localStorage.setItem('currentUser', JSON.stringify(response.user));
          sessionStorage.removeItem('currentUser');
        } else {
          sessionStorage.setItem('currentUser', JSON.stringify(response.user));
          localStorage.removeItem('currentUser');
        }
        setPage('chat');
        showToast(`Welcome back, ${response.user.username}!`, 'success');
        socket.emit('get_online_users');
        socket.emit('get_message_history');
      } else {
        showToast(response.message || 'Authentication failed', 'error');
        // Clear auth settings locally if server rejects
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('currentUser');
        setCurrentUser(null);
        setPage('hero');
      }
    });

    socket.on('register_response', (response) => {
      if (response.success) {
        setCurrentUser(response.user);
        if (rememberMeRef.current) {
          localStorage.setItem('currentUser', JSON.stringify(response.user));
          sessionStorage.removeItem('currentUser');
        } else {
          sessionStorage.setItem('currentUser', JSON.stringify(response.user));
          localStorage.removeItem('currentUser');
        }
        setPage('chat');
        showToast('Account created successfully!', 'success');
        socket.emit('get_online_users');
        socket.emit('get_message_history');
      } else {
        showToast(response.message || 'Registration failed', 'error');
      }
    });
  };

  // Auth Operations
  const handleLogin = (username, password) => {
    if (!username.trim() || !password) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    if (isConnected && socketRef.current) {
      socketRef.current.emit('user_login', { username, password });
    } else {
      // Local Mode Check
      const found = users.find((u) => u.username === username && u.password === password);
      if (found) {
        setCurrentUser(found);
        if (rememberMeRef.current) {
          localStorage.setItem('currentUser', JSON.stringify(found));
          sessionStorage.removeItem('currentUser');
        } else {
          sessionStorage.setItem('currentUser', JSON.stringify(found));
          localStorage.removeItem('currentUser');
        }
        setOnlineUsers(new Set([found.username]));
        setPage('chat');
        showToast(`Welcome back, ${username}!`, 'success');
      } else {
        showToast('Invalid username or password', 'error');
      }
    }
  };

  const handleRegister = (username, password, confirmPassword) => {
    if (!username.trim() || !password || !confirmPassword) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    if (username.length < 3) {
      showToast('Username must be at least 3 characters', 'error');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }

    if (isConnected && socketRef.current) {
      socketRef.current.emit('user_register', { username, password });
    } else {
      // Local Mode Register
      if (users.some((u) => u.username === username)) {
        showToast('Username already exists', 'error');
        return;
      }

      const newUser = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        username,
        password, // stored locally as plain text in local-offline fallback
        createdAt: new Date().toISOString(),
        lastSeen: new Date().toISOString()
      };

      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      localStorage.setItem('chatUsers', JSON.stringify(updatedUsers));

      setCurrentUser(newUser);
      if (rememberMeRef.current) {
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        sessionStorage.removeItem('currentUser');
      } else {
        sessionStorage.setItem('currentUser', JSON.stringify(newUser));
        localStorage.removeItem('currentUser');
      }
      setOnlineUsers(new Set([newUser.username]));
      setPage('chat');
      showToast('Account created successfully!', 'success');
    }
  };

  const handleLogout = () => {
    if (currentUser) {
      if (isConnected && socketRef.current) {
        socketRef.current.emit('user_logout');
      } else {
        setOnlineUsers((prev) => {
          const updated = new Set(prev);
          updated.delete(currentUser.username);
          return updated;
        });
      }
    }

    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    setMessages([]);
    setPage('hero');
    setActiveTab('chat');
    showToast('Logged out successfully', 'success');
  };

  // Messaging operations
  const handleSendMessage = (content) => {
    if (!content.trim() || !currentUser) return;

    if (isConnected && socketRef.current) {
      socketRef.current.emit('send_message', { content });
    } else {
      // Local Mode Save
      const newMessage = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        username: currentUser.username,
        content,
        timestamp: new Date().toISOString(),
        userId: currentUser.id
      };

      const updatedMsgs = [...messages, newMessage];
      setMessages(updatedMsgs);
      localStorage.setItem('chatMessages', JSON.stringify(updatedMsgs));
    }
  };

  const handleResetChat = () => {
    if (isConnected && socketRef.current) {
      socketRef.current.emit('reset_chat');
    } else {
      // Local Mode Reset
      setMessages([]);
      localStorage.setItem('chatMessages', JSON.stringify([]));
      showToast('The local chat log has been reset', 'warning');
    }
  };

  // Update User Profile Settings
  const handleUpdateSettings = (username, currentPassword, newPassword, confirmPassword) => {
    if (!currentUser) return;

    if (!username || !currentPassword) {
      showToast('Username and current password are required', 'error');
      return;
    }

    if (username.length < 3) {
      showToast('Username must be at least 3 characters', 'error');
      return;
    }

    if (currentPassword !== currentUser.password) {
      showToast('Current password is incorrect', 'error');
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }

    if (newPassword && newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }

    // Check duplicate username locally
    if (username !== currentUser.username) {
      if (users.some((u) => u.username === username && u.id !== currentUser.id)) {
        showToast('Username already taken', 'error');
        return;
      }
    }

    // Update locally stored users
    const oldUsername = currentUser.username;
    const updatedUser = {
      ...currentUser,
      username,
      lastSeen: new Date().toISOString()
    };

    if (newPassword) {
      updatedUser.password = newPassword;
    }

    const updatedUsers = users.map((u) => (u.id === currentUser.id ? updatedUser : u));
    setUsers(updatedUsers);
    localStorage.setItem('chatUsers', JSON.stringify(updatedUsers));

    setCurrentUser(updatedUser);
    if (rememberMeRef.current) {
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      sessionStorage.removeItem('currentUser');
    } else {
      sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
      localStorage.removeItem('currentUser');
    }

    // Handle online sidebar lists
    setOnlineUsers((prev) => {
      const updated = new Set(prev);
      if (oldUsername !== username) {
        updated.delete(oldUsername);
        updated.add(username);
      }
      return updated;
    });

    showToast('Settings updated successfully!', 'success');
    setActiveTab('chat');
  };

  const handleToggleTheme = () => {
    // Only keeping dark mode, so toggle theme is a no-op
  };

  const handleToggleRememberMe = (value) => {
    setRememberMe(value);
    localStorage.setItem('rememberMe', JSON.stringify(value));
    
    const user = currentUserRef.current;
    if (user) {
      if (value) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        sessionStorage.removeItem('currentUser');
      } else {
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.removeItem('currentUser');
      }
    }
  };

  return (
    <div className="w-screen h-[100dvh] overflow-hidden">
      {/* Toast Notifications */}
      <div id="toast-container" className="fixed top-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <Toast
              message={toast.message}
              type={toast.type}
              onClose={() => removeToast(toast.id)}
            />
          </div>
        ))}
      </div>

      {/* Pages render */}
      {page === 'hero' && (
        <HeroPage
          onLogin={handleLogin}
          onRegister={handleRegister}
          isConnected={isConnected}
          rememberMe={rememberMe}
          onToggleRememberMe={handleToggleRememberMe}
        />
      )}

      {page === 'chat' && (
        <ChatPage
          currentUser={currentUser}
          messages={messages}
          onlineUsers={onlineUsers}
          isConnected={isConnected}
          theme={theme}
          onLogout={handleLogout}
          onUpdateSettings={handleUpdateSettings}
          onChangeTheme={setTheme}
          onSendMessage={handleSendMessage}
          onResetChat={handleResetChat}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          rememberMe={rememberMe}
          onToggleRememberMe={handleToggleRememberMe}
        />
      )}
    </div>
  );
};

export default App;
