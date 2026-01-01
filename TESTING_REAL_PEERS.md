# Testing with Real Waku Peers

## Setup for Real P2P Testing

### Step 1: Start First Backend (Node 1)
```bash
cd backend
PORT=4000 node server.js
```

### Step 2: Start Second Backend (Node 2) 
Open a NEW terminal window:
```bash
cd backend
PORT=4001 node server2.js
```

### Step 3: Open Two Browsers
- **Browser 1**: Open `http://localhost:4000`
- **Browser 2**: Open `http://localhost:4001`

## How It Works

- Each backend runs its own Waku node
- They discover each other on the Waku network
- Messages sent from Browser 1 → Node 1 → Waku Network → Node 2 → Browser 2
- True peer-to-peer messaging!

## Blob Support

### Sending Blobs (Images, Files, etc.)

**Frontend:**
```javascript
// Convert file to base64
const fileInput = document.getElementById('fileInput');
const file = fileInput.files[0];
const reader = new FileReader();

reader.onload = async function(e) {
  const base64 = e.target.result.split(',')[1]; // Remove data:image/...;base64, prefix
  
  await fetch('http://localhost:4000/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ blob: base64 })
  });
};

reader.readAsDataURL(file);
```

**Backend:**
- Automatically detects if it's a blob or text
- Converts base64 to binary for Waku
- Stores and retrieves blobs properly

### Receiving Blobs

**Frontend:**
```javascript
// When loading messages
messages.forEach(msg => {
  if (msg.blob) {
    // Convert base64 back to blob URL
    const blob = base64ToBlob(msg.blob);
    const url = URL.createObjectURL(blob);
    // Display image: <img src={url} />
  } else {
    // Display text message
  }
});

function base64ToBlob(base64) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes]);
}
```

## Notes

- Wait 20-30 seconds for Waku nodes to discover each other
- Check terminal logs to see peer connections
- Messages will propagate through the Waku network
- Blobs are automatically detected and handled

