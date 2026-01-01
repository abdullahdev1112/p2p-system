# 🪟 Installing nwaku on Windows - Step by Step

## ❌ Chocolatey Doesn't Have nwaku

nwaku is not available in Chocolatey. Here are the **actual ways** to install it:

---

## ✅ Option 1: Download Pre-built Binary (Easiest)

### Step 1: Download nwaku

1. **Go to nwaku releases:**
   - https://github.com/waku-org/nwaku/releases
   - Look for latest release (e.g., `v0.28.0`)

2. **Download Windows binary:**
   - Look for file like: `wakunode2-windows-amd64.exe` or `wakunode2-windows-x86_64.exe`
   - Or download the `.zip` file and extract it

3. **Extract to folder:**
   ```
   C:\nwaku\
   ```

### Step 2: Test nwaku

```powershell
cd C:\nwaku
.\wakunode2.exe --help
```

If it works, you're ready!

---

## ✅ Option 2: Build from Source (If No Binary Available)

### Prerequisites

1. **Install Nim compiler:**
   ```powershell
   choco install nim
   ```

2. **Install Git:**
   ```powershell
   choco install git
   ```

### Build Steps

```powershell
# Clone repository
git clone https://github.com/waku-org/nwaku.git
cd nwaku

# Build (this may take a while)
make nwaku

# Or use Nim directly
nim c -d:release wakunode2/wakunode2.nim
```

**Output:** `wakunode2.exe` in the project directory

---

## ✅ Option 3: Use Docker (If You Have Docker)

```powershell
# Pull nwaku image
docker pull statusteam/nim-waku:v0.28.0

# Run nwaku
docker run -p 60000:60000 statusteam/nim-waku:v0.28.0 --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true
```

---

## 🚀 Quick Start After Installation

### Run nwaku as Full Node:

```powershell
cd C:\nwaku
.\wakunode2.exe --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true --filter=true --lightpush=true
```

**You'll see:**
```
INFO  Listening on /ip4/0.0.0.0/tcp/60000
INFO  Multiaddr: /ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...
```

**Copy that multiaddr!**

---

## 🔍 If No Windows Binary Available

If GitHub releases don't have Windows binary:

1. **Check if there's a Windows build script**
2. **Use Docker** (easiest alternative)
3. **Build from source** (requires Nim)

---

## 💡 Recommended: Check GitHub Releases First

1. Go to: https://github.com/waku-org/nwaku/releases
2. Look for Windows binary in latest release
3. If found → Download and use
4. If not → Use Docker or build from source

---

## 🐳 Docker Alternative (Easiest if No Binary)

If you have Docker installed:

```powershell
# Run nwaku in Docker
docker run -d -p 60000:60000 --name waku-node statusteam/nim-waku:latest --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true

# Check logs for multiaddr
docker logs waku-node
```

This is often easier than building from source!

