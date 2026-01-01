# ⚡ Quick nwaku Setup - Choose One Method

## 🐳 Method 1: Docker (FASTEST - 2 minutes)

**If you have Docker installed:**

```powershell
# Pull and run nwaku
docker run -it -p 60000:60000 wakuorg/nwaku --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true --filter=true --lightpush=true
```

**Done!** You'll see the multiaddr in the output.

---

## 🔨 Method 2: Build from Source (You Already Have It!)

**You downloaded the source code to:** `C:\logos-messaging-nim-0.28.0`

**To build it, you need:**

1. **Install Nim compiler:**
   ```powershell
   choco install nim
   ```

2. **Build nwaku:**
   ```powershell
   cd C:\logos-messaging-nim-0.28.0
   make wakunode2
   ```

3. **Run it:**
   ```powershell
   .\build\wakunode2.exe --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true
   ```

**This takes 10-30 minutes to build.**

---

## ✅ RECOMMENDED: Use Docker

**Do you have Docker?** If yes:
```powershell
docker run -it -p 60000:60000 wakuorg/nwaku --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true
```

**If no Docker:** Install Nim and build (takes longer).

---

## 🎯 What You Need Right Now

**Just tell me:**
1. Do you have Docker? → Use Method 1
2. No Docker? → Install Nim and build (Method 2)

**Which one?** Docker is faster!

