# Quick Start Guide

## 🚀 Start the Application

1. **Install dependencies** (if not already done):
   ```bash
   cd backend
   npm install
   ```

2. **Start the server**:
   ```bash
   cd backend
   node server.js
   ```
   
   Or from the root directory:
   ```bash
   npm start
   ```

3. **Open your browser**:
   Navigate to: **http://localhost:3000**

## 🧪 Test It Out

1. **Send a message**:
   - Enter a message (e.g., "Hello Ghost Lock!")
   - Enter a PIN (e.g., "1234")
   - Click "Send Encrypted Message"

2. **Retrieve messages**:
   - Enter the same PIN you used to send
   - Click "Load Messages"
   - You should see your decrypted message!

## 📝 Notes

- The Waku node may take a few seconds to connect to the network
- Messages are stored in Waku Store nodes for offline retrieval
- Use the same PIN to encrypt and decrypt messages
- Wrong PIN = decryption fails silently

## 🔧 Troubleshooting

- **Port 3000 in use?** Set `PORT=3001` environment variable
- **Waku not connecting?** Wait 10-20 seconds for bootstrap
- **No messages?** Make sure you're using the correct PIN

