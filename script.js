class ChatApp {
    constructor() {
        this.currentUser = null;
        this.messages = [];
        this.users = [];
        this.onlineUsers = new Set();
        this.theme = localStorage.getItem('theme') || 'light';
        this.socket = null;
        this.serverUrl = this.detectServerUrl();
        this.isConnected = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        
        this.init();
    }

    detectServerUrl() {
        // Try to detect if we're running on a server or locally
        const hostname = window.location.hostname;
        const port = window.location.port || (window.location.protocol === 'https:' ? '443' : '80');
        
        // If running locally, try common development ports
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            return `http://localhost:3000`; // Default server port
        }
        
        // If running on network, use current host with server port
        return `http://${hostname}:3000`;
    }

    init() {
        this.setupEventListeners();
        this.applyTheme();
        this.updateConnectionStatus();
        this.initializeNetworkConnection();
        this.checkAuthStatus();
    }

    async initializeNetworkConnection() {
        try {
            // Try to connect to WebSocket server
            await this.connectToServer();
        } catch (error) {
            console.warn('WebSocket server not available, falling back to local mode');
            this.showToast('Running in local mode - network chat unavailable', 'warning');
            this.fallbackToLocalMode();
        }
    }

    async connectToServer() {
        return new Promise((resolve, reject) => {
            try {
                // Try to load Socket.IO from CDN
                if (typeof io === 'undefined') {
                    this.loadSocketIO().then(() => {
                        this.establishConnection(resolve, reject);
                    }).catch(() => {
                        this.fallbackToLocalMode();
                        resolve();
                    });
                } else {
                    this.establishConnection(resolve, reject);
                }
            } catch (error) {
                this.fallbackToLocalMode();
                resolve();
            }
        });
    }

    loadSocketIO() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/socket.io/4.7.2/socket.io.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    establishConnection(resolve, reject) {
        try {
            this.socket = io(this.serverUrl, {
                transports: ['websocket', 'polling'],
                timeout: 5000
            });

            this.socket.on('connect', () => {
                console.log('Connected to chat server');
                this.isConnected = true;
                this.reconnectAttempts = 0;
                this.setupSocketListeners();
                this.updateConnectionStatus();
                this.showToast('Connected to network chat', 'success');
                resolve();
            });

            this.socket.on('connect_error', () => {
                console.log('Failed to connect to server, using local mode');
                this.fallbackToLocalMode();
                resolve();
            });

            this.socket.on('disconnect', () => {
                this.isConnected = false;
                this.updateConnectionStatus();
                this.showToast('Disconnected from server', 'warning');
                this.attemptReconnect();
            });

            // Timeout fallback
            setTimeout(() => {
                if (!this.isConnected) {
                    this.fallbackToLocalMode();
                    resolve();
                }
            }, 5000);

        } catch (error) {
            this.fallbackToLocalMode();
            resolve();
        }
    }

    setupSocketListeners() {
        if (!this.socket) return;

        // Listen for new messages
        this.socket.on('message_received', (message) => {
            // Check if message already exists to prevent duplicates
            const existingMessage = this.messages.find(m => m.id === message.id);
            if (!existingMessage) {
                this.messages.push(message);
                this.loadMessages();
                if (message.userId !== this.currentUser?.id) {
                    this.showToast(`New message from ${message.username}`, 'success');
                }
            }
        });

        // Listen for user online/offline events
        this.socket.on('user_online', (data) => {
            this.onlineUsers.add(data.username);
            this.updateOnlineUsers();
        });

        this.socket.on('user_offline', (data) => {
            this.onlineUsers.delete(data.username);
            this.updateOnlineUsers();
        });

        // Listen for online users list
        this.socket.on('online_users', (users) => {
            this.onlineUsers.clear();
            users.forEach(user => this.onlineUsers.add(user.username));
            this.updateOnlineUsers();
        });

        // Listen for message history
        this.socket.on('message_history', (messages) => {
            this.messages = messages;
            this.loadMessages();
            this.showToast(`Loaded ${messages.length} messages from server`, 'success');
        });

        // Listen for authentication responses
        this.socket.on('auth_response', (response) => {
            if (response.success) {
                this.currentUser = response.user;
                this.showChatPage();
                this.showToast(`Welcome back, ${response.user.username}!`, 'success');
                this.socket.emit('get_online_users');
                this.socket.emit('get_message_history');
            } else {
                this.showToast(response.message || 'Authentication failed', 'error');
            }
        });

        // Listen for registration responses
        this.socket.on('register_response', (response) => {
            if (response.success) {
                this.currentUser = response.user;
                this.showChatPage();
                this.showToast('Account created successfully!', 'success');
                this.socket.emit('get_online_users');
            } else {
                this.showToast(response.message || 'Registration failed', 'error');
            }
        });
    }

    fallbackToLocalMode() {
        console.log('Running in local mode');
        this.isConnected = false;
        this.messages = JSON.parse(localStorage.getItem('chatMessages') || '[]');
        this.users = JSON.parse(localStorage.getItem('chatUsers') || '[]');
        this.loadMessages();
        this.updateOnlineUsers();
        this.updateConnectionStatus();
    }

    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            setTimeout(() => {
                console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
                this.connectToServer();
            }, 3000 * this.reconnectAttempts);
        }
    }

    setupEventListeners() {
        // Auth form listeners
        document.getElementById('show-register').addEventListener('click', (e) => {
            e.preventDefault();
            this.showRegisterForm();
        });

        document.getElementById('show-login').addEventListener('click', (e) => {
            e.preventDefault();
            this.showLoginForm();
        });

        document.getElementById('login').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        document.getElementById('register').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Chat listeners
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        document.getElementById('settings-btn').addEventListener('click', () => {
            this.showSettingsPage();
        });

        document.getElementById('back-to-chat').addEventListener('click', () => {
            this.showChatPage();
        });

        document.getElementById('message-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendMessage();
        });

        // Settings listeners
        document.getElementById('settings-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSettingsUpdate();
        });

        // Theme listeners
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        document.getElementById('light-theme').addEventListener('click', () => {
            this.setTheme('light');
        });

        document.getElementById('dark-theme').addEventListener('click', () => {
            this.setTheme('dark');
        });

        // Message input auto-resize and enter key handling
        const messageInput = document.getElementById('message-input');
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Auto-resize textarea
        messageInput.addEventListener('input', () => {
            this.autoResizeTextarea(messageInput);
        });

        // Auto-scroll setup
        this.setupAutoScroll();
    }

    showRegisterForm() {
        document.getElementById('login-form').classList.remove('active');
        document.getElementById('register-form').classList.add('active');
    }

    showLoginForm() {
        document.getElementById('register-form').classList.remove('active');
        document.getElementById('login-form').classList.add('active');
    }

    handleLogin() {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;

        if (!username || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        if (this.isConnected && this.socket) {
            // Network mode - authenticate with server
            this.socket.emit('user_login', { username, password });
        } else {
            // Local mode - use localStorage
            const user = this.users.find(u => u.username === username && u.password === password);
            
            if (user) {
                this.currentUser = user;
                localStorage.setItem('currentUser', JSON.stringify(user));
                this.showChatPage();
                this.showToast(`Welcome back, ${username}!`, 'success');
                this.addUserOnline(user.username);
            } else {
                this.showToast('Invalid username or password', 'error');
            }
        }
    }

    handleRegister() {
        const username = document.getElementById('register-username').value.trim();
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;

        if (!username || !password || !confirmPassword) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        if (username.length < 3) {
            this.showToast('Username must be at least 3 characters', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showToast('Passwords do not match', 'error');
            return;
        }

        if (password.length < 6) {
            this.showToast('Password must be at least 6 characters', 'error');
            return;
        }

        if (this.isConnected && this.socket) {
            // Network mode - register with server
            this.socket.emit('user_register', { username, password });
        } else {
            // Local mode - use localStorage
            if (this.users.find(u => u.username === username)) {
                this.showToast('Username already exists', 'error');
                return;
            }

            const newUser = {
                id: Date.now(),
                username,
                password,
                createdAt: new Date().toISOString(),
                lastSeen: new Date().toISOString()
            };

            this.users.push(newUser);
            localStorage.setItem('chatUsers', JSON.stringify(this.users));
            
            this.currentUser = newUser;
            localStorage.setItem('currentUser', JSON.stringify(newUser));
            
            this.showChatPage();
            this.showToast('Account created successfully!', 'success');
            this.addUserOnline(newUser.username);
        }
    }

    handleLogout() {
        if (this.currentUser) {
            if (this.isConnected && this.socket) {
                // Network mode - notify server
                this.socket.emit('user_logout');
            } else {
                // Local mode
                this.removeUserOnline(this.currentUser.username);
            }
        }
        
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showHeroPage();
        this.showToast('Logged out successfully', 'success');
    }

    checkAuthStatus() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            // In network mode, we'll re-authenticate with the server
            if (this.isConnected && this.socket) {
                this.socket.emit('user_login', {
                    username: this.currentUser.username,
                    password: this.currentUser.password
                });
            } else {
                this.showChatPage();
                this.addUserOnline(this.currentUser.username);
            }
        } else {
            this.showHeroPage();
        }
    }

    showHeroPage() {
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        document.getElementById('hero-page').classList.add('active');
        this.clearAuthForms();
    }

    showChatPage() {
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        document.getElementById('chat-page').classList.add('active');
        this.loadMessages();
        this.updateOnlineUsers();
        this.startMessageSimulation();
    }

    showSettingsPage() {
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        document.getElementById('settings-page').classList.add('active');
        this.loadCurrentUserSettings();
    }

    clearAuthForms() {
        document.getElementById('login').reset();
        document.getElementById('register').reset();
    }

    sendMessage() {
        const messageInput = document.getElementById('message-input');
        const content = messageInput.value.trim();
        
        if (!content || !this.currentUser) return;

        const message = {
            id: Date.now(),
            username: this.currentUser.username,
            content,
            timestamp: new Date().toISOString(),
            userId: this.currentUser.id
        };

        // Send message to server if connected
        if (this.isConnected && this.socket) {
            this.socket.emit('send_message', { content });
        } else {
            // Fallback to local storage if not connected
            this.messages.push(message);
            localStorage.setItem('chatMessages', JSON.stringify(this.messages));
            this.loadMessages();
        }
        
        messageInput.value = '';
    }

    // Removed - No bot simulation needed
    simulateNetworkMessage() {
        // This method is now empty - no bots or demo users
        return;
    }

    startMessageSimulation() {
        // Removed message simulation - only real users
        // No intervals needed for bot simulation
        return;
    }

    stopMessageSimulation() {
        // No simulation to stop - only real users
        return;
    }

    loadMessages() {
        const container = document.getElementById('messages-container');
        container.innerHTML = '';

        // Load recent messages
        const recentMessages = this.messages.slice(-100);

        if (recentMessages.length === 0) {
            const welcomeMsg = document.createElement('div');
            welcomeMsg.className = 'message message-other';
            const mode = this.isConnected ? 'Network' : 'Local';
            welcomeMsg.innerHTML = `
                <div class="message-header">
                    <span class="message-username">System</span>
                    <span class="message-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div class="message-content">
                    <p>Welcome to Local Network Chat! Running in ${mode} mode.</p>
                    <p>Start a conversation by typing a message below.</p>
                </div>
            `;
            container.appendChild(welcomeMsg);
        }

        recentMessages.forEach(message => {
            const messageEl = document.createElement('div');
            messageEl.className = `message ${message.userId === this.currentUser?.id ? 'message-own' : 'message-other'}`;
            
            const time = new Date(message.timestamp).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
            });

            messageEl.innerHTML = `
                <div class="message-header">
                    <span class="message-username">${this.escapeHtml(message.username)}</span>
                    <span class="message-time">${time}</span>
                </div>
                <div class="message-content">${this.escapeHtml(message.content)}</div>
            `;

            container.appendChild(messageEl);
        });

        this.scrollToBottom();
    }



    autoResizeTextarea(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 300) + 'px';
    }

    setupAutoScroll() {
        const container = document.getElementById('messages-container');
        let isUserScrolling = false;
        let scrollTimeout;

        container.addEventListener('scroll', () => {
            const isAtBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 10;
            isUserScrolling = !isAtBottom;
            
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                isUserScrolling = false;
            }, 2000);
        });

        // Store original method
        this.originalScrollToBottom = this.scrollToBottom;
        this.scrollToBottom = () => {
            if (!isUserScrolling) {
                this.originalScrollToBottom();
            }
        };
    }

    scrollToBottom() {
        const container = document.getElementById('messages-container');
        container.scrollTop = container.scrollHeight;
    }

    addUserOnline(username) {
        this.onlineUsers.add(username);
        this.updateOnlineUsers();
    }

    removeUserOnline(username) {
        this.onlineUsers.delete(username);
        this.updateOnlineUsers();
    }

    // Network connection status methods
    getConnectionInfo() {
        return {
            isConnected: this.isConnected,
            serverUrl: this.serverUrl,
            reconnectAttempts: this.reconnectAttempts,
            socketId: this.socket?.id || null
        };
    }

    // Manual reconnection
    reconnectToServer() {
        if (!this.isConnected) {
            this.showToast('Attempting to reconnect...', 'warning');
            this.connectToServer();
        } else {
            this.showToast('Already connected to server', 'success');
        }
    }

    updateConnectionStatus() {
        const connectionIndicator = document.getElementById('connection-status');
        if (connectionIndicator) {
            if (this.isConnected) {
                connectionIndicator.textContent = '🟢 Online';
                connectionIndicator.className = 'connection-indicator online';
            } else {
                connectionIndicator.textContent = '🔴 Offline';
                connectionIndicator.className = 'connection-indicator offline';
            }
        }
    }

    updateOnlineUsers() {
        const usersList = document.getElementById('users-list');
        const usersCount = document.getElementById('online-users-count');
        
        usersList.innerHTML = '';
        
        // Sort users alphabetically, with current user first
        const sortedUsers = Array.from(this.onlineUsers).sort((a, b) => {
            if (this.currentUser && a === this.currentUser.username) return -1;
            if (this.currentUser && b === this.currentUser.username) return 1;
            return a.localeCompare(b);
        });

        sortedUsers.forEach(username => {
            const userEl = document.createElement('div');
            userEl.className = 'user-item';
            const isCurrentUser = this.currentUser && username === this.currentUser.username;
            
            userEl.innerHTML = `
                <span class="user-status"></span>
                <span class="user-name">${this.escapeHtml(username)}${isCurrentUser ? ' (You)' : ''}</span>
            `;
            usersList.appendChild(userEl);
        });

        const userCount = this.onlineUsers.size;
        usersCount.textContent = `${userCount} user${userCount !== 1 ? 's' : ''} online`;
        
        // Update connection status indicator
        this.updateConnectionStatus();
    }

    updateConnectionStatus() {
        const chatHeader = document.querySelector('.chat-header .header-left');
        let statusIndicator = chatHeader.querySelector('.connection-status');
        
        if (!statusIndicator) {
            statusIndicator = document.createElement('span');
            statusIndicator.className = 'connection-status';
            statusIndicator.style.fontSize = '0.8rem';
            statusIndicator.style.marginLeft = '1rem';
            chatHeader.appendChild(statusIndicator);
        }
        
        if (this.isConnected) {
            statusIndicator.textContent = '🟢 Network Mode';
            statusIndicator.style.color = 'var(--success-color)';
        } else {
            statusIndicator.textContent = '🔴 Local Mode';
            statusIndicator.style.color = 'var(--warning-color)';
        }
    }

    loadCurrentUserSettings() {
        if (!this.currentUser) return;
        
        document.getElementById('settings-username').value = this.currentUser.username;
        document.getElementById('settings-current-password').value = '';
        document.getElementById('settings-new-password').value = '';
        document.getElementById('settings-confirm-password').value = '';
    }

    handleSettingsUpdate() {
        if (!this.currentUser) return;

        const username = document.getElementById('settings-username').value.trim();
        const currentPassword = document.getElementById('settings-current-password').value;
        const newPassword = document.getElementById('settings-new-password').value;
        const confirmPassword = document.getElementById('settings-confirm-password').value;

        if (!username || !currentPassword) {
            this.showToast('Username and current password are required', 'error');
            return;
        }

        if (username.length < 3) {
            this.showToast('Username must be at least 3 characters', 'error');
            return;
        }

        if (currentPassword !== this.currentUser.password) {
            this.showToast('Current password is incorrect', 'error');
            return;
        }

        if (newPassword && newPassword !== confirmPassword) {
            this.showToast('New passwords do not match', 'error');
            return;
        }

        if (newPassword && newPassword.length < 6) {
            this.showToast('New password must be at least 6 characters', 'error');
            return;
        }

        // Check if username is taken by another user
        if (username !== this.currentUser.username) {
            const existingUser = this.users.find(u => u.username === username && u.id !== this.currentUser.id);
            if (existingUser) {
                this.showToast('Username already taken', 'error');
                return;
            }
        }

        // Update user data
        const oldUsername = this.currentUser.username;
        this.currentUser.username = username;
        this.currentUser.lastSeen = new Date().toISOString();
        
        if (newPassword) {
            this.currentUser.password = newPassword;
        }

        // Update in users array
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            this.users[userIndex] = { ...this.currentUser };
            localStorage.setItem('chatUsers', JSON.stringify(this.users));
        }

        // Update current user in localStorage
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));

        // Update online users list if username changed
        if (oldUsername !== username) {
            this.removeUserOnline(oldUsername);
            this.addUserOnline(username);
        }

        this.showToast('Settings updated successfully!', 'success');
        
        // Clear sensitive fields
        document.getElementById('settings-current-password').value = '';
        document.getElementById('settings-new-password').value = '';
        document.getElementById('settings-confirm-password').value = '';
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
    }

    setTheme(theme) {
        this.theme = theme;
        this.applyTheme();
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
        localStorage.setItem('theme', this.theme);
        
        // Update theme toggle button
        const themeToggle = document.getElementById('theme-toggle');
        themeToggle.textContent = this.theme === 'light' ? '🌙' : '☀️';
        themeToggle.title = `Switch to ${this.theme === 'light' ? 'dark' : 'light'} mode`;
        
        // Update theme buttons in settings
        document.getElementById('light-theme').classList.toggle('active', this.theme === 'light');
        document.getElementById('dark-theme').classList.toggle('active', this.theme === 'dark');
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.opacity = '0';
                setTimeout(() => {
                    if (toast.parentNode) {
                        toast.parentNode.removeChild(toast);
                    }
                }, 300);
            }
        }, 4000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Clean up network connections and remove user from online list
    cleanup() {
        if (this.currentUser) {
            if (this.isConnected && this.socket) {
                this.socket.emit('user_logout');
            }
            this.removeUserOnline(this.currentUser.username);
        }
        
        if (this.socket) {
            this.socket.disconnect();
        }
    }

    // Get chat statistics including network info
    getStats() {
        return {
            totalMessages: this.messages.length,
            totalUsers: this.users.length,
            onlineUsers: this.onlineUsers.size,
            currentUser: this.currentUser?.username || 'Not logged in',
            networkMode: this.isConnected,
            serverUrl: this.serverUrl,
            socketConnected: this.socket?.connected || false
        };
    }

    // Clear all chat data (for testing)
    clearAllData() {
        if (confirm('Are you sure you want to clear all chat data? This cannot be undone.')) {
            localStorage.removeItem('chatMessages');
            localStorage.removeItem('chatUsers');
            localStorage.removeItem('currentUser');
            this.messages = [];
            this.users = [];
            this.currentUser = null;
            this.onlineUsers.clear();
            this.showToast('All data cleared', 'warning');
            this.showHeroPage();
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chatApp = new ChatApp();
    
    // Handle page unload
    window.addEventListener('beforeunload', () => {
        if (window.chatApp) {
            window.chatApp.cleanup();
        }
    });
    
    // Handle visibility change (when user switches tabs)
    document.addEventListener('visibilitychange', () => {
        if (window.chatApp && window.chatApp.currentUser) {
            if (document.hidden) {
                // User switched away from tab
                window.chatApp.removeUserOnline(window.chatApp.currentUser.username);
            } else {
                // User came back to tab
                window.chatApp.addUserOnline(window.chatApp.currentUser.username);
                window.chatApp.loadMessages(); // Refresh messages when returning
            }
        }
    });
    
    // Handle online/offline events
    window.addEventListener('online', () => {
        if (window.chatApp && window.chatApp.currentUser) {
            window.chatApp.showToast('Connection restored', 'success');
            window.chatApp.addUserOnline(window.chatApp.currentUser.username);
        }
    });
    
    window.addEventListener('offline', () => {
        if (window.chatApp && window.chatApp.currentUser) {
            window.chatApp.showToast('Connection lost', 'warning');
        }
    });
    
    // Console helper for debugging
    console.log('Local Network Chat App initialized!');
    console.log('Access the app instance via window.chatApp');
    console.log('Available methods: getStats(), clearAllData()');
});