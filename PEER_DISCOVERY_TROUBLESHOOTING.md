# 🔍 Peer Discovery Troubleshooting Guide

## Problem: Nodes Not Discovering Each Other

If you see "No peers available" even though both servers are running, this is a common issue with Waku P2P networks.

---

## ✅ What I've Added

### 1. **Peer Status Checking**
- Added `/status` endpoint that shows:
  - `lightPushPeers`: Number of Light Push peers connected
  - `storePeers`: Number of Store peers connected
  - `wakuReady`: Whether Waku node is initialized

### 2. **Periodic Peer Monitoring**
- Terminal logs now show peer counts every 30 seconds
- You'll see: `✅ Light Push peers: X connected` or `⚠️ Light Push peers: 0 (still searching...)`

### 3. **Better Send Diagnostics**
- Before sending, checks current peer count
- Shows peer count in response messages
- Better error messages with instructions

---

## 🔧 How to Check Peer Status

### Method 1: Check Status Endpoint

**On PC:**
```powershell
curl http://localhost:4000/status
```

**On Laptop:**
```powershell
curl http://localhost:4000/status
```

**Response:**
```json
{
  "wakuReady": true,
  "lightPushPeers": 0,
  "storePeers": 0,
  "message": "Waku node is ready (Light Push: 0, Store: 0)"
}
```

### Method 2: Check Terminal Logs

Look for these messages every 30 seconds:
```
✅ Light Push peers: 1 connected
✅ Store peers: 1 connected
```

Or:
```
⚠️ Light Push peers: 0 (still searching...)
⚠️ Store peers: 0 (still searching...)
```

---

## 🚨 Why Peers Might Not Connect

### 1. **Network Isolation**
- Both nodes connect to public Waku bootstrap network
- They discover each other through that network
- This can take **1-5 minutes** or longer
- Sometimes they never discover each other if network conditions are poor

### 2. **Firewall/NAT Issues**
- Firewalls might block P2P connections
- NAT (Network Address Translation) can prevent direct connections
- VPNs might interfere with peer discovery

### 3. **Bootstrap Network Issues**
- Public Waku bootstrap nodes might be slow or unavailable
- Network latency affects discovery time

---

## 💡 Solutions

### Solution 1: Wait Longer (Recommended First Step)
1. **Keep both servers running**
2. **Wait 3-5 minutes** (not just 30 seconds)
3. **Check terminal logs** - you should see peer counts increasing
4. **Check `/status` endpoint** periodically

### Solution 2: Restart Both Servers
Sometimes restarting helps:
1. Stop both servers (Ctrl+C)
2. Wait 10 seconds
3. Start PC server first
4. Wait 10 seconds
5. Start Laptop server
6. Wait 3-5 minutes

### Solution 3: Check Network Connectivity
1. **Verify both machines are on same network:**
   ```powershell
   # On PC
   ipconfig
   # Note the IP address (e.g., 192.168.1.100)
   
   # On Laptop
   ipconfig
   # Note the IP address (e.g., 192.168.1.101)
   ```

2. **Test network connectivity:**
   ```powershell
   # On PC, ping laptop
   ping 192.168.1.101
   
   # On Laptop, ping PC
   ping 192.168.1.100
   ```

3. **Check firewall:**
   - Windows Firewall might block Node.js
   - Allow Node.js through firewall
   - Or temporarily disable firewall for testing

### Solution 4: Use Public Waku Test Network
The nodes are already using public Waku bootstrap nodes. If they're not connecting:
- Check internet connectivity on both machines
- Verify no VPN is blocking Waku traffic
- Check if corporate firewall blocks P2P protocols

---

## 📊 Expected Timeline

| Time | What Should Happen |
|------|-------------------|
| 0-20s | Node starts, connects to bootstrap |
| 20-60s | Searching for peers (may show 0 peers) |
| 1-3 min | Peers start connecting (peer count increases) |
| 3-5 min | Should have at least 1-2 peers connected |
| 5+ min | If still 0 peers, there's likely a network issue |

---

## 🎯 Success Indicators

✅ **You'll know it's working when:**
- Terminal shows: `✅ Light Push peers: 1+ connected`
- Terminal shows: `✅ Store peers: 1+ connected`
- `/status` endpoint shows `lightPushPeers > 0`
- Messages send with `status: "sent"` instead of `"queued"`
- Messages appear when you click "Load Messages"

---

## 🔄 Testing Workflow

1. **Start PC server:**
   ```powershell
   cd D:\waku\backend
   node server.js
   ```

2. **Start Laptop server:**
   ```powershell
   cd path\to\waku\backend
   node server.js
   ```

3. **Wait 2-3 minutes**, then check status:
   ```powershell
   # On PC
   curl http://localhost:4000/status
   
   # On Laptop  
   curl http://localhost:4000/status
   ```

4. **Watch terminal logs** - you should see peer counts updating every 30 seconds

5. **Once peers > 0**, try sending messages:
   - Send from PC
   - Load messages on Laptop
   - Should see the message!

---

## ⚠️ Important Notes

- **Peer discovery is SLOW** - this is normal for P2P networks
- **Messages are queued** - they'll be delivered once peers connect
- **Both nodes must be running** - if one stops, the other loses its peer
- **Network conditions matter** - poor internet = slower discovery

---

## 🆘 Still Not Working?

If after 5+ minutes you still have 0 peers:

1. **Check internet connection** on both machines
2. **Check firewall settings** - allow Node.js
3. **Try restarting both servers**
4. **Check terminal for errors** - any red error messages?
5. **Verify both machines can access internet** (not just local network)

The Waku network relies on public bootstrap nodes. If your network blocks P2P traffic or has strict firewall rules, peer discovery may not work.

---

## 📝 Next Steps

Once peers connect:
- ✅ Messages will send immediately (status: "sent")
- ✅ Messages will appear when loading
- ✅ Blob transfers will work
- ✅ You'll see peer counts in terminal logs

Good luck! 🚀

