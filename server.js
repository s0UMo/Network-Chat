const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcrypt');

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
// Serve static files from React build directory
app.use(express.static(path.join(__dirname, 'client/dist')));

// In-memory storage (replace with database in production)
const users = new Map(); // userId -> user data
const messages = []; // Array of messages
const onlineUsers = new Map(); // socketId -> user data
const userSockets = new Map(); // userId -> socketId

// Seed predefined admin account (admin / admin123)
const adminPasswordHash = bcrypt.hashSync('admin123', 10);
users.set('admin-id', {
    username: 'admin',
    password: adminPasswordHash,
    createdAt: new Date().toISOString(),
    lastSeen: new Date().toISOString(),
    isAdmin: true
});

// Helper functions
const hashPassword = async (password) => {
    return await bcrypt.hash(password, 10);
};

const verifyPassword = async (password, hash) => {
    return await bcrypt.compare(password, hash);
};

const generateUserId = () => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

const getUserByUsername = (username) => {
    for (let [id, user] of users) {
        if (user.username === username) {
            return { id, ...user };
        }
    }
    return null;
};

const broadcastOnlineUsers = () => {
    const onlineUsersList = Array.from(onlineUsers.values()).map(user => ({
        username: user.username,
        id: user.id
    }));
    io.emit('online_users', onlineUsersList);
};

// Serve test page
app.get('/test', (req, res) => {
    res.sendFile(path.join(__dirname, 'test-chat.html'));
});

// Fallback all other client requests to React HTML entrypoint
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Handle user registration
    socket.on('user_register', async (data) => {
        try {
            const { username, password } = data;

            // Validation
            if (!username || !password) {
                socket.emit('register_response', {
                    success: false,
                    message: 'Username and password are required'
                });
                return;
            }

            if (username.length < 3) {
                socket.emit('register_response', {
                    success: false,
                    message: 'Username must be at least 3 characters long'
                });
                return;
            }

            if (password.length < 6) {
                socket.emit('register_response', {
                    success: false,
                    message: 'Password must be at least 6 characters long'
                });
                return;
            }

            // Check if username already exists
            if (getUserByUsername(username)) {
                socket.emit('register_response', {
                    success: false,
                    message: 'Username already exists'
                });
                return;
            }

            // Create new user
            const userId = generateUserId();
            const hashedPassword = await hashPassword(password);
            
            const newUser = {
                username,
                password: hashedPassword,
                createdAt: new Date().toISOString(),
                lastSeen: new Date().toISOString(),
                isAdmin: false
            };

            users.set(userId, newUser);

            // Add to online users
            const userData = { id: userId, username, isAdmin: false };
            onlineUsers.set(socket.id, userData);
            userSockets.set(userId, socket.id);

            // Send success response
            socket.emit('register_response', {
                success: true,
                user: userData
            });

            // Broadcast updated online users
            broadcastOnlineUsers();

            console.log(`User registered: ${username}`);

        } catch (error) {
            console.error('Registration error:', error);
            socket.emit('register_response', {
                success: false,
                message: 'Registration failed. Please try again.'
            });
        }
    });

    // Handle user login
    socket.on('user_login', async (data) => {
        try {
            const { username, password } = data;

            // Validation
            if (!username || !password) {
                socket.emit('auth_response', {
                    success: false,
                    message: 'Username and password are required'
                });
                return;
            }

            // Find user
            const user = getUserByUsername(username);
            if (!user) {
                socket.emit('auth_response', {
                    success: false,
                    message: 'Invalid username or password'
                });
                return;
            }

            // Verify password
            const isValidPassword = await verifyPassword(password, user.password);
            if (!isValidPassword) {
                socket.emit('auth_response', {
                    success: false,
                    message: 'Invalid username or password'
                });
                return;
            }

            // Remove from previous socket if already connected
            const existingSocketId = userSockets.get(user.id);
            if (existingSocketId && onlineUsers.has(existingSocketId)) {
                onlineUsers.delete(existingSocketId);
            }

            // Add to online users
            const userData = { id: user.id, username: user.username, isAdmin: user.isAdmin || false };
            onlineUsers.set(socket.id, userData);
            userSockets.set(user.id, socket.id);

            // Update last seen
            const userRecord = users.get(user.id);
            userRecord.lastSeen = new Date().toISOString();
            users.set(user.id, userRecord);

            // Send success response
            socket.emit('auth_response', {
                success: true,
                user: userData
            });

            // Broadcast updated online users
            broadcastOnlineUsers();

            console.log(`User logged in: ${username}`);

        } catch (error) {
            console.error('Login error:', error);
            socket.emit('auth_response', {
                success: false,
                message: 'Login failed. Please try again.'
            });
        }
    });

    // Handle user logout
    socket.on('user_logout', () => {
        const user = onlineUsers.get(socket.id);
        if (user) {
            onlineUsers.delete(socket.id);
            userSockets.delete(user.id);
            broadcastOnlineUsers();
            console.log(`User logged out: ${user.username}`);
            
            // Reset chat if no users are present
            if (onlineUsers.size === 0) {
                console.log('🧹 No users left online. Deleting the chat history...');
                messages.splice(0, messages.length);
                io.emit('chat_reset');
            }
        }
    });

    // Handle send message
    socket.on('send_message', (messageData) => {
        const user = onlineUsers.get(socket.id);
        if (!user) {
            socket.emit('error', { message: 'Not authenticated' });
            return;
        }

        const message = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            username: user.username,
            content: messageData.content,
            timestamp: new Date().toISOString(),
            userId: user.id
        };

        // Store message
        messages.push(message);

        // Keep only last 1000 messages to prevent memory issues
        if (messages.length > 1000) {
            messages.splice(0, messages.length - 1000);
        }

        // Broadcast message to all connected users
        io.emit('message_received', message);

        console.log(`Message from ${user.username}: ${messageData.content}`);
    });

    // Handle get message history
    socket.on('get_message_history', () => {
        const user = onlineUsers.get(socket.id);
        if (!user) {
            socket.emit('error', { message: 'Not authenticated' });
            return;
        }

        // Send last 100 messages
        const recentMessages = messages.slice(-100);
        socket.emit('message_history', recentMessages);
    });

    // Handle reset chat (Admin only)
    socket.on('reset_chat', () => {
        const user = onlineUsers.get(socket.id);
        if (!user || !user.isAdmin) {
            socket.emit('error', { message: 'Unauthorized: Admin privileges required' });
            return;
        }

        // Empty messages array
        messages.splice(0, messages.length);

        // Broadcast to all users
        io.emit('chat_reset');

        console.log(`🧹 Chat reset by admin: ${user.username}`);
    });

    // Handle get online users
    socket.on('get_online_users', () => {
        const user = onlineUsers.get(socket.id);
        if (!user) {
            socket.emit('error', { message: 'Not authenticated' });
            return;
        }

        const onlineUsersList = Array.from(onlineUsers.values()).map(user => ({
            username: user.username,
            id: user.id
        }));
        socket.emit('online_users', onlineUsersList);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
        const user = onlineUsers.get(socket.id);
        if (user) {
            console.log(`User disconnected: ${user.username}`);
            onlineUsers.delete(socket.id);
            userSockets.delete(user.id);
            
            // Update user's last seen
            const userRecord = users.get(user.id);
            if (userRecord) {
                userRecord.lastSeen = new Date().toISOString();
                users.set(user.id, userRecord);
            }
            
            // Broadcast updated online users
            broadcastOnlineUsers();

            // Reset chat if no users are present
            if (onlineUsers.size === 0) {
                console.log('🧹 No users left online. Deleting the chat history...');
                messages.splice(0, messages.length);
                io.emit('chat_reset');
            }
        } else {
            console.log(`Anonymous user disconnected: ${socket.id}`);
        }
    });

    // Handle ping for connection testing
    socket.on('ping', () => {
        socket.emit('pong');
    });
});

// Error handling
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (error) => {
    console.error('Unhandled Rejection:', error);
});

// Start server
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

server.listen(PORT, HOST, () => {
    console.log(`\n🚀 Network Chat Server Started!`);
    console.log(`📍 Server running on http://${HOST}:${PORT}`);
    console.log(`🌐 Network access: http://[YOUR_IP]:${PORT}`);
    console.log(`📱 Other devices can connect using your local IP address\n`);
    
    // Display network interfaces
    const os = require('os');
    const interfaces = os.networkInterfaces();
    
    console.log('📡 Available network interfaces:');
    Object.keys(interfaces).forEach(name => {
        interfaces[name].forEach(iface => {
            if (iface.family === 'IPv4' && !iface.internal) {
                console.log(`   ${name}: http://${iface.address}:${PORT}`);
            }
        });
    });
    console.log('\n💡 Share the above URLs with other users on your network!\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    server.close(() => {
        console.log('✅ Server shut down gracefully');
        process.exit(0);
    });
});

// API endpoint to get server status
app.get('/api/status', (req, res) => {
    res.json({
        status: 'running',
        onlineUsers: onlineUsers.size,
        totalMessages: messages.length,
        totalRegisteredUsers: users.size,
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// API endpoint to get basic stats
app.get('/api/stats', (req, res) => {
    res.json({
        users: {
            registered: users.size,
            online: onlineUsers.size
        },
        messages: {
            total: messages.length,
            recent: messages.slice(-10)
        },
        server: {
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            timestamp: new Date().toISOString()
        }
    });
});