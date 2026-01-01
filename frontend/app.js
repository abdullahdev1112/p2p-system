// Dynamic API URL - use current hostname and port
// For cross-machine testing: Change this to your PC's IP address
// Example: const API_URL = "http://192.168.1.100:4000";
const API_URL = `http://${window.location.hostname}:${window.location.port || 4000}`;
// Extract port from current location to identify which server we're on
const CURRENT_PORT = window.location.port || '4000';

function showStatus(message, type = "info") {
  const statusDiv = document.getElementById("status");
  statusDiv.innerHTML = `<div class="status ${type}">${message}</div>`;
  setTimeout(() => {
    statusDiv.innerHTML = "";
  }, 5000);
}

async function checkLibp2pStatus() {
  try {
    const response = await fetch(`${API_URL}/status`);
    const data = await response.json();
    return data.ready;
  } catch (error) {
    return false;
  }
}

async function sendMessage() {
  const messageInput = document.getElementById("message");
  const fileInput = document.getElementById("fileInput");
  
  const message = messageInput.value.trim();
  const file = fileInput.files[0];

  if (!message && !file) {
    showStatus("Please enter a message or select a file", "error");
    return;
  }

  // Check if libp2p is ready
  const isReady = await checkLibp2pStatus();
  if (!isReady) {
    showStatus("⏳ libp2p node is connecting... Please wait 10-20 seconds and try again.", "info");
    return;
  }

  let payload = {};
  
  if (file) {
    // Handle file/blob upload
    const reader = new FileReader();
    reader.onload = async function(e) {
      const base64 = e.target.result.split(',')[1]; // Remove data:image/...;base64, prefix
      payload = { 
        blob: base64, 
        filename: file.name, 
        filetype: file.type,
        size: file.size
      };
      await sendPayload(payload);
    };
    reader.readAsDataURL(file);
  } else {
    // Handle text message
    payload = { message };
    await sendPayload(payload);
  }

  async function sendPayload(payloadData) {
    try {
      const response = await fetch(`${API_URL}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadData)
      });

      const data = await response.json();

      if (response.ok) {
        if (data.status === "sent") {
          showStatus(`✅ ${data.message || "Message sent successfully!"}`, "success");
        } else if (data.status === "queued") {
          showStatus("⏳ Message queued - waiting for peers to connect", "info");
        } else {
          showStatus("Message sent successfully!", "success");
        }
        messageInput.value = "";
        fileInput.value = ""; // Clear file input
        loadMessages(); // Reload messages to see the sent message
      } else {
        if (response.status === 503 && data.instructions) {
          // Show detailed instructions for peer connection
          const instructions = data.instructions.join('\n');
          showStatus(`⚠️ ${data.error}\n\n${instructions}`, "warning");
          console.warn("Peer connection issue:", data);
        } else if (response.status === 503) {
          showStatus("⏳ Waku node is still connecting... Please wait a few more seconds.", "info");
        } else {
          showStatus(data.error || "Failed to send message", "error");
        }
      }
    } catch (error) {
      showStatus("Error connecting to backend: " + error.message, "error");
      console.error("Send error:", error);
    }
  }
}

async function loadMessages() {
  const messagesDiv = document.getElementById("messages");
  messagesDiv.innerHTML = '<div class="loading">Loading messages from libp2p pubsub...</div>';

  // Check if libp2p is ready
  const isReady = await checkLibp2pStatus();
  if (!isReady) {
    messagesDiv.innerHTML = '<div class="loading" style="color: #ff9800;">⏳ libp2p node is connecting... Please wait 10-20 seconds and try again.</div>';
    showStatus("libp2p node is not ready yet", "info");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/messages`);
    const messages = await response.json();

    if (!response.ok) {
      if (response.status === 503) {
        messagesDiv.innerHTML = '<div class="loading" style="color: #ff9800;">⏳ libp2p node is still connecting... Please wait a few more seconds.</div>';
        showStatus("libp2p node is still connecting", "info");
        return;
      }
      throw new Error(messages.error || "Failed to fetch messages");
    }

    console.log("Received messages:", messages);
    
    if (messages.length === 0) {
      messagesDiv.innerHTML = '<div class="loading">No messages found.</div>';
      return;
    }

    messagesDiv.innerHTML = "";

    messages.forEach((msg, index) => {
      const messageItem = document.createElement("div");
      
      // Determine if message was sent by this user or received
      // Priority: 1) Check sent flag explicitly, 2) Check sender ID
      let isSent = false;
      
      if (msg.sent === true) {
        // Explicitly marked as sent
        isSent = true;
      } else if (msg.sent === false) {
        // Explicitly marked as received
        isSent = false;
      } else if (msg.sender) {
        // Fallback: check sender ID
        if (msg.sender === "remote") {
          isSent = false; // Remote = received
        } else if (msg.sender.includes(`server-${CURRENT_PORT}`)) {
          isSent = true; // Same server = sent
        } else {
          isSent = false; // Different server = received
        }
      }
      
      const isReceived = !isSent;
      
      // Debug log
      console.log("Message detection:", {
        text: (msg.message || "blob").substring(0, 20),
        sender: msg.sender,
        sent: msg.sent,
        isSent: isSent,
        currentPort: CURRENT_PORT
      });
      
      // Style based on sent/received
      if (isSent) {
        messageItem.className = "message-item message-sent";
        messageItem.style.background = "#e3f2fd";
        messageItem.style.borderLeft = "4px solid #2196f3";
        messageItem.style.marginLeft = "auto";
        messageItem.style.marginRight = "0";
        messageItem.style.maxWidth = "70%";
      } else {
        messageItem.className = "message-item message-received";
        messageItem.style.background = "#f5f5f5";
        messageItem.style.borderLeft = "4px solid #4caf50";
        messageItem.style.marginRight = "auto";
        messageItem.style.marginLeft = "0";
        messageItem.style.maxWidth = "70%";
      }
      
      // Add sender label
      const senderLabel = isSent ? "You" : "Other User";
      const senderColor = isSent ? "#2196f3" : "#4caf50";
      
      // Handle blobs (binary data)
      if (msg.blob) {
        // Convert base64 to blob URL for display
        const binaryString = atob(msg.blob);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const filetype = msg.filetype || 'application/octet-stream';
        const filename = msg.filename || 'file.bin';
        const blob = new Blob([bytes], { type: filetype });
        const url = URL.createObjectURL(blob);
        
        // Detect if it's an image using filetype from message
        const isImage = filetype.startsWith('image/');
        if (isImage) {
          messageItem.innerHTML = `
            <div style="font-size: 0.75em; color: ${senderColor}; font-weight: 600; margin-bottom: 5px;">${senderLabel}</div>
            <div class="message-decrypted">
              <img src="${url}" style="max-width: 100%; border-radius: 8px;" alt="Received image" />
              <div style="margin-top: 8px; font-size: 0.85em; color: #666;">${filename} (${(msg.size || 0).toLocaleString()} bytes)</div>
            </div>
          `;
        } else {
          messageItem.innerHTML = `
            <div style="font-size: 0.75em; color: ${senderColor}; font-weight: 600; margin-bottom: 5px;">${senderLabel}</div>
            <div class="message-decrypted">
              <a href="${url}" download="${filename}">Download File: ${filename}</a>
              <div style="margin-top: 8px; font-size: 0.85em; color: #666;">${filetype} (${(msg.size || 0).toLocaleString()} bytes)</div>
            </div>
          `;
        }
      } else {
        // Handle text messages
        const messageText = typeof msg === 'string' ? msg : (msg.message || msg);
        messageItem.innerHTML = `
          <div style="font-size: 0.75em; color: ${senderColor}; font-weight: 600; margin-bottom: 5px;">${senderLabel}</div>
          <div class="message-decrypted">${messageText}</div>
        `;
      }
      
      messagesDiv.appendChild(messageItem);
    });

    showStatus(`Loaded ${messages.length} message(s)`, "success");
  } catch (error) {
    messagesDiv.innerHTML = `<div class="loading" style="color: #dc3545;">Error: ${error.message}</div>`;
    showStatus("Error loading messages: " + error.message, "error");
    console.error("Load messages error:", error);
  }
}

// Connect to peer function
async function connectPeer() {
  const peerMultiaddrInput = document.getElementById("peerMultiaddr");
  const peerMultiaddr = peerMultiaddrInput.value.trim();
  
  if (!peerMultiaddr) {
    showStatus("Please enter a peer multiaddr", "error");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/connect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ peerMultiaddr })
    });

    const data = await response.json();

    if (response.ok) {
      showStatus(`✅ ${data.message || "Connected to peer!"}`, "success");
      peerMultiaddrInput.value = "";
    } else {
      showStatus(data.error || "Failed to connect", "error");
    }
  } catch (error) {
    showStatus("Error connecting to peer: " + error.message, "error");
    console.error("Connect error:", error);
  }
}

// Allow Enter key to send
document.getElementById("message").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    sendMessage();
  }
});

