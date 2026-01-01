# Cross-Machine P2P Testing Guide

## 🎯 Goal
Test Waku P2P messaging between two different machines (PC + Laptop) to verify:
1. ✅ Real peer-to-peer connection (not localhost)
2. ✅ Text messages work across machines
3. ✅ Blob/file transfer works correctly
4. ✅ Messages are properly identified (sent vs received)

---

## 📋 Pre-Testing Checklist

### Machine 1 (PC)
- [ ] Node.js installed (`node --version`)
- [ ] Project code copied/cloned
- [ ] Dependencies installed (`cd backend && npm install`)
- [ ] Firewall allows port 4000 (or chosen port)
- [ ] Know the PC's IP address (see below)

### Machine 2 (Laptop)
- [ ] Node.js installed (`node --version`)
- [ ] Project code copied/cloned
- [ ] Dependencies installed (`cd backend && npm install`)
- [ ] Firewall allows port 4000 (or chosen port)
- [ ] Can access PC's IP address on same network

### Network Requirements
- [ ] Both machines on same WiFi/LAN network
- [ ] No VPN blocking local network traffic
- [ ] Firewalls allow Node.js/port 4000

---

## 🔧 Setup Instructions

### Step 1: Find IP Addresses

**On PC (Windows):**
```powershell
ipconfig
```
Look for `IPv4 Address` under your active network adapter (usually WiFi or Ethernet).
Example: `192.168.1.100`

**On Laptop (Windows):**
```powershell
ipconfig
```
Example: `192.168.1.101`

**On Laptop (Mac/Linux):**
```bash
ifconfig
# or
ip addr
```

### Step 2: Start Server on PC

**On PC:**
```powershell
cd D:\waku\backend
node server.js
```

You should see:
```
Backend running on port 4000
Frontend available at http://localhost:4000
Waku node started, connecting to peers...
```

### Step 3: Start Server on Laptop

**On Laptop:**
```powershell
cd path\to\waku\backend
node server.js
```

You should see:
```
Backend running on port 4000
Frontend available at http://localhost:4000
Waku node started, connecting to peers...
```

### Step 4: Access Frontend

**On PC:**
- Open browser: `http://localhost:4000`

**On Laptop:**
- Open browser: `http://localhost:4000`
- OR if you want to access PC's frontend: `http://[PC_IP]:4000`
  - Example: `http://192.168.1.100:4000`

---

## 🧪 Testing Checklist

### Test 1: Waku Node Connection
- [ ] **PC Terminal**: See "✅ Waku node ready - connected to Light Push peers"
- [ ] **PC Terminal**: See "✅ Waku node ready - connected to Store peers"
- [ ] **Laptop Terminal**: See "✅ Waku node ready - connected to Light Push peers"
- [ ] **Laptop Terminal**: See "✅ Waku node ready - connected to Store peers"
- [ ] **Wait 1-2 minutes** for nodes to discover each other through Waku network

### Test 2: Text Message (PC → Laptop)
- [ ] **On PC**: Type message "Hello from PC!"
- [ ] **On PC**: Click "Send Message"
- [ ] **On PC**: See status "Message sent successfully!" or "Message queued"
- [ ] **On Laptop**: Click "Load Messages"
- [ ] **On Laptop**: See message "Hello from PC!" with label "Other User"
- [ ] **On PC**: Click "Load Messages"
- [ ] **On PC**: See message "Hello from PC!" with label "You"

### Test 3: Text Message (Laptop → PC)
- [ ] **On Laptop**: Type message "Hello from Laptop!"
- [ ] **On Laptop**: Click "Send Message"
- [ ] **On Laptop**: See status "Message sent successfully!" or "Message queued"
- [ ] **On PC**: Click "Load Messages"
- [ ] **On PC**: See message "Hello from Laptop!" with label "Other User"
- [ ] **On Laptop**: Click "Load Messages"
- [ ] **On Laptop**: See message "Hello from Laptop!" with label "You"

### Test 4: Blob/Image Transfer (PC → Laptop)
- [ ] **On PC**: Click "Choose File" and select an image (JPG, PNG)
- [ ] **On PC**: Click "Send Message / File"
- [ ] **On PC**: See status "Message sent successfully!" or "Message queued"
- [ ] **On PC Terminal**: See log "📤 Sending blob message: image.jpg (XXXX bytes)"
- [ ] **On Laptop**: Click "Load Messages"
- [ ] **On Laptop**: See image displayed with label "Other User"
- [ ] **On Laptop**: Verify image looks correct (not corrupted)
- [ ] **On PC**: Click "Load Messages"
- [ ] **On PC**: See image displayed with label "You"

### Test 5: Blob/File Transfer (Laptop → PC)
- [ ] **On Laptop**: Click "Choose File" and select a file (PDF, text, etc.)
- [ ] **On Laptop**: Click "Send Message / File"
- [ ] **On Laptop**: See status "Message sent successfully!" or "Message queued"
- [ ] **On Laptop Terminal**: See log "📤 Sending blob message: file.pdf (XXXX bytes)"
- [ ] **On PC**: Click "Load Messages"
- [ ] **On PC**: See download link with label "Other User"
- [ ] **On PC**: Click download link and verify file opens correctly
- [ ] **On Laptop**: Click "Load Messages"
- [ ] **On Laptop**: See download link with label "You"

### Test 6: Multiple Messages
- [ ] **On PC**: Send 3-4 text messages
- [ ] **On Laptop**: Send 2-3 text messages
- [ ] **On Both**: Click "Load Messages"
- [ ] **On Both**: Verify all messages appear in correct order
- [ ] **On Both**: Verify "You" vs "Other User" labels are correct

### Test 7: Large Blob Test (Optional)
- [ ] **On PC**: Send a larger file (1-5 MB image)
- [ ] **On Laptop**: Verify it receives and displays correctly
- [ ] **On Both Terminals**: Check file size matches

---

## 🔍 What to Check in Terminal Logs

### Successful Send:
```
📤 Sending text message: Hello!
📤 Tracking sent message (hash: ...)
✅ Message sent successfully to 1 peer(s) via Waku network
```

### Successful Receive:
```
🔍 Querying Waku Store for messages...
📨 Found message in Waku Store!
📨 Received message from another peer: "Hello!"
```

### Blob Send:
```
📤 Sending blob message: image.jpg (123456 bytes, type: image/jpeg)
📤 Tracking sent message (hash: ...)
✅ Message sent successfully to 1 peer(s) via Waku network
```

### Blob Receive:
```
📨 Found message in Waku Store!
📨 Received blob message from another peer (123456 bytes)
```

---

## ⚠️ Troubleshooting

### Problem: "No peers available"
**Solution:**
- Wait 2-5 minutes for nodes to discover each other
- Check both terminals show "Waku node ready"
- Verify both machines are on same network
- Try restarting both servers

### Problem: Messages not appearing
**Solution:**
- Check terminal logs for errors
- Verify Store peers are connected (see "connected to Store peers")
- Wait 30-60 seconds after sending, then click "Load Messages"
- Check browser console (F12) for errors

### Problem: Blob appears corrupted
**Solution:**
- Check terminal logs for blob size
- Verify file size matches on both sides
- Try with a smaller file first
- Check browser console for errors

### Problem: Can't access other machine's frontend
**Solution:**
- Verify IP address is correct
- Check firewall allows port 4000
- Try `ping [IP_ADDRESS]` to verify network connectivity
- Use `localhost:4000` on each machine instead

---

## 📊 Expected Results

✅ **Success Criteria:**
- Both nodes connect to Waku network
- Text messages send and receive correctly
- Blobs/images transfer without corruption
- Messages correctly labeled as "You" vs "Other User"
- All messages appear in Waku Store (P2P network, not local storage)

---

## 🎉 Next Steps After Testing

If all tests pass:
1. ✅ P2P messaging works across machines
2. ✅ Blob transfer works correctly
3. ✅ Message identification works
4. ✅ System is truly peer-to-peer (no local storage)

If tests fail:
1. Check terminal logs for specific errors
2. Verify network connectivity
3. Check firewall settings
4. Try restarting both servers
5. Wait longer for peer discovery (can take 2-5 minutes)

---

## 📝 Notes

- **Peer Discovery Time**: Waku nodes can take 1-5 minutes to discover each other through the public Waku network. This is normal.
- **Message Queuing**: If you see "Message queued", the message will be delivered once peers connect.
- **Blob Size**: Very large files (>10MB) may take longer or fail. Test with smaller files first.
- **Network**: Both machines must be on the same network (same WiFi/LAN) for best results.

