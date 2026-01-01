# 🔌 Manual Peer Connection - Step by Step

## The Problem

**Two light nodes cannot discover each other automatically.**  
**Solution: Connect them manually using multiaddr.**

---

## Step 1: Start PC Node (Get Its Multiaddr)

**On PC:**
```powershell
cd D:\waku\backend
node server.js
```

**Look for this in the logs:**
```
📋 This node's peer ID: QmPC...
📋 This node's addresses:
   /ip4/192.168.1.100/tcp/60000/ws
   /ip4/127.0.0.1/tcp/60000/ws

🔗 Share this multiaddr with the other node:
   /ip4/192.168.1.100/tcp/60000/p2p/QmPC...
```

**Copy the multiaddr** (the `/ip4/.../p2p/...` line)

---

## Step 2: Start Laptop Node (Get Its Multiaddr)

**On Laptop:**
```powershell
cd path\to\waku\backend
node server.js
```

**Look for this in the logs:**
```
📋 This node's peer ID: QmLaptop...
📋 This node's addresses:
   /ip4/192.168.1.101/tcp/60000/ws

🔗 Share this multiaddr with the other node:
   /ip4/192.168.1.101/tcp/60000/p2p/QmLaptop...
```

**Copy the multiaddr**

---

## Step 3: Restart PC with Laptop's Multiaddr

**Stop PC node (Ctrl+C), then:**
```powershell
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.101/tcp/60000/p2p/QmLaptop..."
node server.js
```

**Replace with your actual laptop multiaddr!**

---

## Step 4: Restart Laptop with PC's Multiaddr

**Stop Laptop node (Ctrl+C), then:**
```powershell
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/QmPC..."
node server.js
```

**Replace with your actual PC multiaddr!**

---

## Step 5: Verify Connection

**You should see in BOTH terminals:**
```
🔌 Manually connecting to peer: /ip4/...
✅ Successfully connected to peer via manual dial!
📊 Total connections: 1
   - Connected to: Qm...
```

**If you see this, they're connected!** ✅

---

## Step 6: Test Messages

1. **Send message from PC** → Should see "Message sent successfully"
2. **Load messages on Laptop** → Should see the message!
3. **Send message from Laptop** → Should see "Message sent successfully"
4. **Load messages on PC** → Should see the message!

---

## Troubleshooting

### Error: "Could not connect to peer"

**Check:**
1. ✅ IP address is correct (use `ipconfig` to verify)
2. ✅ Firewall allows Node.js (Windows Firewall)
3. ✅ Both nodes are running
4. ✅ Multiaddr format is correct: `/ip4/IP/tcp/PORT/p2p/PEER_ID`

### Error: "No peer available" when sending

**This means:**
- Nodes are connected (libp2p)
- But Waku protocols (Light Push) aren't ready yet

**Solution:**
- Wait 10-20 seconds after connection
- Check terminal for "Light Push protocol available"
- Then try sending again

### Still Not Working?

1. **Verify connection:**
   ```powershell
   # Check if nodes see each other
   # Look for "Total connections: 1" in both terminals
   ```

2. **Check firewall:**
   ```powershell
   # Temporarily disable Windows Firewall to test
   # Or allow Node.js through firewall
   ```

3. **Verify IP addresses:**
   ```powershell
   # On PC
   ipconfig
   # Note the IPv4 address
   
   # On Laptop
   ipconfig
   # Should be on same subnet (e.g., 192.168.1.x)
   ```

---

## Quick Reference

**Multiaddr Format:**
```
/ip4/192.168.1.100/tcp/60000/p2p/QmPeerId...
```

**Parts:**
- `/ip4/192.168.1.100` = IP address
- `/tcp/60000` = Port (usually 60000)
- `/p2p/Qm...` = Peer ID (from node logs)

---

## Expected Timeline

| Time | What Happens |
|------|-------------|
| 0-5s | Node starts, shows multiaddr |
| 5-10s | Manual dial connects |
| 10-15s | Protocols ready |
| 15s+ | **Messages work!** |

**Total: ~15 seconds** (vs 1-5 minutes with automatic discovery)

---

## Success Indicators

✅ **Connection successful:**
- Terminal shows: "Successfully connected to peer"
- Terminal shows: "Total connections: 1"
- Terminal shows: "Light Push protocol available"

✅ **Messages working:**
- Send shows: "Message sent successfully"
- Load shows: Messages appear
- Both nodes can send/receive

---

**This WILL work!** The manual connection bypasses all discovery issues. 🚀

