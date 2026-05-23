# Network Chat

A premium real-time chat application built with **React (Vite) + Tailwind CSS v4** on the frontend, and a **Node.js Express + Socket.io** backend. Features a sleek 3-column responsive dashboard with custom themes, secure markdown rendering, and administrative room controls.

---

## 🚀 Features

- **3-Column Dashboard UI:**
  - *Column 1 (Left Navigation):* Narrow icons-only sidebar for user profiles, navigation tabs, and session controls.
  - *Column 2 (Middle Users):* Dynamic list tracking active online users on the network.
  - *Column 3 (Right Panel):* Muted slate/indigo message stream and inline settings panel.
- **Secure Markdown Formatting:** Native support for bold, italics, links, lists, inline code, and code blocks using `marked` with strict XSS sanitization.
- **Administrative Utilities:** Pre-seeded `admin` credentials to wipe room logs, plus automated backend cleanup when the room becomes empty.
- **Session Control ("Remember me"):** Configure whether to save cookies/session details persistently (`localStorage`) or wipe details on browser tab close (`sessionStorage`).
- **Offline Local Mode:** Seamless fallback to device-specific `localStorage` chat logs and credentials if network server connectivity is lost.

---

## 🛠️ Project Structure

```
Network-Chat/
├── server.js               # Node.js Express & Socket.io server
├── Dockerfile              # Docker configuration for cloud deployment (e.g. Hugging Face Spaces)
├── package.json            # Root tasks and package definitions
├── README.md               # Project documentation
└── client/                 # React frontend application
    ├── index.html          # Frontend page entrypoint
    ├── vite.config.js      # Vite compilation configurations
    ├── src/
    │   ├── main.jsx        # React root initializer
    │   ├── App.jsx         # App state manager & websocket client
    │   ├── index.css       # Tailwind stylesheet & custom variables
    │   └── components/     # UI rendering components (ChatPage, HeroPage, SettingsPage, Toast)
    └── package.json        # Frontend dependencies
```

---

## 📋 Pre-seeded Admin Credentials

Logging in with the admin account activates special chat controls:
- **Username:** `admin`
- **Password:** `admin123`

*When logged in, a **Reset Chat** button appears in the main header to clear message history. This account cannot be hijacked as registering the username `admin` is blocked by the server.*

---

## 💻 Local Installation & Setup

### Step 1: Install Dependencies
Open a terminal in the root directory and install packages for both the server and client:
```bash
npm run install-all
```

### Step 2: Build the Application
Compile the React code into production-ready static assets:
```bash
npm run build
```

### Step 3: Start the Application
Run both the Express server and the client together:
```bash
npm start
```
*Open **[http://localhost:3000](http://localhost:3000)** in your browser.*

---

## ⚡ Configuration & Scripts

All shortcut commands are defined in the root `package.json`:
- **`npm run install-all`**: Installs root server and sub-client node modules.
- **`npm run build`**: Compiles frontend JSX assets into `/client/dist`.
- **`npm run dev`**: Starts concurrently the Node server and the Vite React hot-reloading dev environment.
- **`PORT=8080 npm start`**: Runs the server on a custom port.

---

## ☁️ Free Cloud Deployment (No CC)

You can host this application completely for free without entering a credit card by hosting the **frontend on Vercel** and the **backend on Hugging Face Spaces**.

### 1. Deploy Backend to Hugging Face Spaces
Hugging Face Spaces allows you to host Docker containers for free:
1. Sign up on [Hugging Face](https://huggingface.co/) (Free).
2. Click **New Space** -> Select **Docker** SDK -> Choose the **Blank** template.
3. Push your repository to the Hugging Face Space Git remote (or upload the files `server.js`, `package.json`, `package-lock.json`, `database.sql`, and `Dockerfile` via the HF Web interface).
4. Once built, your backend will be running at:
   `https://[your-username]-[your-space-name].hf.space`

### 2. Deploy Frontend to Vercel
Vercel is the easiest place to host static React sites for free:
1. Sign up on [Vercel](https://vercel.com/) (Free).
2. Import your GitHub repository or use Vercel CLI.
3. Configure the Project Settings:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add the following **Environment Variable**:
   - Key: `VITE_BACKEND_URL`
   - Value: `https://[your-username]-[your-space-name].hf.space` *(your Hugging Face Space URL)*
5. Click **Deploy**.