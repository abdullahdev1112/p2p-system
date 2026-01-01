# 🚀 Quick Start - Waku P2P Messaging

## ⚠️ IMPORTANT: You Need TWO Servers Running!

For P2P messaging to work, you **MUST** have **TWO** Waku nodes running simultaneously.

---

## Method 1: Use the Startup Script (Easiest)

### Windows PowerShell:
```powershell
cd backend
.\start-both.ps1
```

This will open two separate terminal windows, one for each server.

### Or use Node.js script:
```powershell
cd backend
npm run start:both
```

---

## Method 2: Manual Start (Two Terminals)

### Terminal 1 - Start Server 1 (Port 4000):
```powershell
cd backend
$env:PORT=4000
node server.js
```

### Terminal 2 - Start Server 2 (Port 4001):
```powershell
cd backend
$env:PORT=4001
node server2.js
```

---

## Step 3: Open Two Browser Windows

1. **Browser Window 1**: Open `http://localhost:4000`
2. **Browser Window 2**: Open `http://localhost:4001`

---

## Step 4: Wait for Connection

⏳ **Wait 20-30 seconds** for the Waku nodes to discover each other and connect.

You'll see in the terminal:
```
✅ Waku node ready - connected to Light Push peers
```

---

## Step 5: Test P2P Messaging

1. **In Browser 1** (localhost:4000):
   - Type a message
   - Click "Send Message"

2. **In Browser 2** (localhost:4001):
   - Click "Load Messages"
   - You should see the message from Browser 1!

3. **In Browser 2**:
   - Type a message
   - Click "Send Message"

4. **In Browser 1**:
   - Click "Load Messages"
   - You should see the message from Browser 2!

---

## ✅ Success Indicators

- ✅ Both terminals show "Waku node ready"
- ✅ Messages appear in both browsers
- ✅ Your messages show as "You" (blue)
- ✅ Other user's messages show as "Other User" (gray)

---

## ❌ Troubleshooting

### Error: "No Waku peers available"
- **Solution**: Make sure BOTH servers are running!
- Check both terminal windows are open
- Wait 20-30 seconds for nodes to connect

### Messages not appearing
- Wait longer (Waku discovery can take time)
- Check terminal logs for errors
- Make sure both browsers are on different ports (4000 and 4001)

### Port already in use
- Close any existing servers
- Make sure no other apps are using ports 4000 or 4001

---

## 📝 Notes

- **Blob Support**: You can send images/files - they're automatically detected and handled
- **True P2P**: Messages go through Waku network, not local storage
- **Sender Identification**: Messages are marked as "You" or "Other User"

