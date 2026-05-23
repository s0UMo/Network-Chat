# Local Network Chat Application

A real-time chat application that works across your local network, allowing multiple users to chat with each other in real-time.

## 🚀 Features

- **Real-time messaging** across local network
- **User authentication** with secure password hashing
- **Online user tracking** - see who's currently active
- **Dark/Light theme** support
- **Responsive design** for desktop and mobile
- **Automatic fallback** to local mode if server unavailable
- **No bots or fake users** - only real people

## 📋 Prerequisites

- **Node.js** (version 14 or higher)
- **npm** (comes with Node.js)

## 🛠️ Installation & Setup

### Step 1: Download Files
Save all the provided files in the same directory:
```
your-chat-folder/
├── server.js
├── package.json
├── index.html
├── styles.css
├── script.js
└── README.md
```

### Step 2: Install Dependencies
Open terminal/command prompt in your project folder and run:
```bash
npm install
```

### Step 3: Start the Server
```bash
npm start
```

You should see output like:
```
🚀 Local Network Chat Server Started!
📍 Server running on http://0.0.0.0:3000
🌐 Network access: http://[YOUR_IP]:3000

📡 Available network interfaces:
   WiFi: http://192.168.1.100:3000
   Ethernet: http://192.168.1.101:3000
```

### Step 4: Connect from Other Devices
Share the IP address shown in the terminal with other users on your network. They can access the chat by opening their browser and going to:
```
http://192.168.1.100:3000
```
(Replace with your actual IP address)

## 🌐 How to Use

### For Users:
1. **Register** a new account or **Login** with existing credentials
2. **Start chatting** - messages appear in real-time for all users
3. **See online users** in the sidebar
4. **Toggle themes** between light and dark mode
5. **Update profile** in settings page

### For Administrators:
- View server status: `http://your-ip:3000/api/status`
- View statistics: `http://your-ip:3000/api/stats`
- Monitor terminal for connection logs

## 🔧 Configuration

### Change Server Port
```bash
PORT=8080 npm start
```

### Enable Development Mode (auto-restart)
```bash
npm run dev
```

## 📱 Device Compatibility

- **Desktop browsers**: Chrome, Firefox, Safari, Edge
- **Mobile browsers**: iOS Safari, Android Chrome
- **Tablets**: Full responsive support

## 🔒 Security Features

- **Password hashing** using bcrypt
- **Input validation** on both client and server
- **XSS protection** with HTML escaping
- **Connection authentication** required for messaging

## 🔧 Troubleshooting

### Chat Not Showing on Other Devices
1. **Check server is running**: Make sure you see "🚀 Local Network Chat Server Started!" in terminal
2. **Verify IP address**: Use the IP address shown in terminal, not localhost
3. **Check firewall**: Ensure port 3000 is not blocked by firewall
4. **Network connectivity**: Make sure all devices are on the same WiFi/network
5. **Browser cache**: Try refreshing the page or opening in incognito mode

### Connection Issues
- **Status indicator**: Look for 🟢 Online or 🔴 Offline in the header
- **Reconnect**: The app automatically attempts to reconnect
- **Local mode**: If network fails, chat works locally with stored messages

### Message Not Sending
- **Check connection**: Ensure you see "🟢 Online" status
- **Refresh page**: Try refreshing if connection seems stuck
- **Clear browser data**: Clear cache and cookies if issues persist

## 🚨 Troubleshooting

### "Server not available" message
- Check if Node.js server is running
- Verify the correct IP address and port
- Ensure devices are on the same network
- Check firewall settings

### Can't connect from other devices
- Make sure server is bound to `0.0.0.0` not `localhost`
- Check your router/firewall settings
- Verify the IP address is correct
- Try different port if 3000 is blocked

### Messages not appearing
- Refresh the browser page
- Check browser console for errors
- Verify WebSocket connection in Network tab

## 💡 Tips

- **Find your IP address**:
  - Windows: `ipconfig`
  - Mac/Linux: `ifconfig` or `ip addr show`
  
- **Share connection easily**: Use QR code generators with your IP address

- **Mobile access**: Bookmark the URL on mobile devices for easy access

## 🔄 Fallback Mode

If the server is unavailable, the app automatically falls back to local mode where:
- Users can still use the interface
- Messages are stored locally
- Only current user appears online
- Data is device-specific

## 🛑 Stopping the Server

Press `Ctrl+C` in the terminal where the server is running.

## 📊 Server API Endpoints

- `GET /api/status` - Server status and basic stats
- `GET /api/stats` - Detailed statistics and recent messages

## ⚡ Performance

- Supports up to 100+ concurrent users
- Message history limited to 1000 messages (configurable)
- Automatic memory management
- Graceful connection handling

## 🤝 Contributing

This is a local network application. Modify the code as needed for your specific requirements.

## 📄 License

MIT License - feel free to modify and distribute.

---

**Enjoy your local network chat! 🎉**