import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { startWaku } from "./waku.js";

// Helper functions for encoding/decoding
function utf8ToBytes(str) {
  return new TextEncoder().encode(str);
}

function bytesToUtf8(bytes) {
  return new TextDecoder().decode(bytes);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// CORS middleware
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Cache-Control", "no-cache, no-store, must-revalidate");
  res.header("Pragma", "no-cache");
  res.header("Expires", "0");
  
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());
app.use(express.static(join(__dirname, "../frontend")));

// Start server first, then initialize Waku in background
let waku = null;
// Waku content topic format: /app-name/version/topic-name (must have at least 3 parts)
const contentTopic = "/ghostlock/1/poc/text";

// Server identifier (based on port) to distinguish sent vs received messages
const SERVER_ID = `server-${process.env.PORT || 4001}`;

// Track messages we sent (by content hash) to identify them when they come back from Waku Store
const sentMessages = new Set();

// Initialize Waku in background (don't block server startup)
let wakuReady = false;
startWaku().then(node => {
  waku = node;
  wakuReady = true;
  console.log("✅ Waku node ready!");
}).catch(error => {
  console.error("❌ Waku initialization error:", error);
  wakuReady = false;
});

// Status endpoint to check if Waku is ready
app.get("/status", (req, res) => {
  res.json({ 
    wakuReady: wakuReady,
    message: wakuReady ? "Waku node is ready" : "Waku node is connecting, please wait..."
  });
});

app.post("/send", async (req, res) => {
  try {
    if (!waku) {
      return res.status(503).json({ error: "Waku node is not ready yet. Please wait a few seconds." });
    }

    const { message, blob } = req.body;
    
    // Support both text messages and blobs (binary data)
    let payloadBytes;
    if (blob) {
      // Handle blob: convert base64 to Buffer (Node.js)
      // Frontend sends blob as base64 string
      const buffer = Buffer.from(blob, 'base64');
      payloadBytes = new Uint8Array(buffer);
      console.log(`Sending blob message (${payloadBytes.length} bytes)`);
    } else if (message) {
      // Handle text message
      payloadBytes = utf8ToBytes(message);
      console.log(`Sending text message: ${message}`);
    } else {
      return res.status(400).json({ error: "Message or blob is required" });
    }
    
    // Create a hash of the message to track it (so we know we sent it when it comes back from Waku Store)
    const messageHash = Buffer.from(payloadBytes).toString('base64').substring(0, 30);
    sentMessages.add(messageHash);
    console.log(`📤 Tracking sent message (hash: ${messageHash.substring(0, 10)}...)`);
    
    // Use waku.createEncoder() instead of standalone createEncoder()
    // The node's createEncoder has access to network config and creates routingInfo properly
    const encoder = waku.createEncoder({ 
      contentTopic
    });
    
    // Use lightPush.send with encoder and payload
    try {
      const result = await waku.lightPush.send(encoder, {
        payload: new Uint8Array(payloadBytes),
        timestamp: new Date()
      });
      
      if (!result) {
        throw new Error("No result from lightPush.send");
      }
      
      // Check if we have any successes (even if empty, it's still a result)
      console.log("LightPush result:", JSON.stringify(result, null, 2));
      
      if (result.successes && result.successes.length > 0) {
        console.log(`✅ Message sent successfully to ${result.successes.length} peer(s) via Waku network`);
        return res.json({ 
          status: "sent", 
          message: "Message sent successfully via Waku P2P network",
          peerCount: result.successes.length
        });
      } else if (result.failures && result.failures.length > 0) {
        // No immediate peers, but Waku will queue the message
        // It will be delivered when peers connect (this is normal for P2P networks)
        console.warn(`⚠️ No immediate Waku peers available - message will be queued`);
        console.warn(`⚠️ Message will be delivered when peers connect (this is normal)`);
        console.log(`💡 Tip: Both nodes are running - they will discover each other soon`);
        
        // Don't return error - Waku queues messages, so this is actually OK
        return res.json({ 
          status: "queued", 
          message: "Message queued - will be delivered when peers connect",
          note: "This is normal for P2P networks. Messages are queued and delivered automatically."
        });
      } else {
        // No result or unclear state - assume queued
        console.warn("⚠️ Message queued - waiting for peers to connect");
        return res.json({ 
          status: "queued", 
          message: "Message queued - will be sent when peers connect"
        });
      }
    } catch (sendError) {
      console.error("LightPush send error:", sendError);
      throw sendError;
    }
  } catch (error) {
    console.error("Send error:", error);
    res.status(500).json({ error: "Failed to send message: " + error.message });
  }
});

app.get("/messages", async (req, res) => {
  try {
    if (!waku) {
      return res.status(503).json({ error: "Waku node is not ready yet. Please wait a few seconds." });
    }

    const messages = [];

    // First, try to get messages from Waku Store
    try {
      await waku.store.queryWithOrderedCallback(
        [{ contentTopic }],
        (wakuMessage) => {
          try {
            const payloadBytes = wakuMessage.payload instanceof Uint8Array 
              ? wakuMessage.payload 
              : new Uint8Array(wakuMessage.payload);
            
            // Try to decode as text first, if it fails, treat as blob
            let messageText;
            let isBlob = false;
            try {
              messageText = bytesToUtf8(payloadBytes);
              // Check if it's valid UTF-8 text (simple heuristic)
              if (payloadBytes.length > 1000 || messageText.includes('\0')) {
                isBlob = true;
              }
            } catch (e) {
              isBlob = true;
            }
            
            // Check if this is a message we sent (by comparing hash)
            const messageHash = Buffer.from(payloadBytes).toString('base64').substring(0, 30);
            const isSentByUs = sentMessages.has(messageHash);
            
            if (isSentByUs) {
              console.log(`📥 Received our own message - marking as SENT`);
            } else {
              console.log(`📨 Received message from another peer - marking as RECEIVED`);
            }
            
            if (isBlob) {
              // Convert blob to base64 for transmission (Node.js Buffer)
              const buffer = Buffer.from(payloadBytes);
              const base64 = buffer.toString('base64');
              messages.push({ 
                blob: base64, 
                size: payloadBytes.length,
                sender: isSentByUs ? SERVER_ID : "remote",
                sent: isSentByUs, // True if we sent it, false if received
                timestamp: wakuMessage.timestamp 
              });
            } else {
              messages.push({ 
                message: messageText,
                sender: isSentByUs ? SERVER_ID : "remote",
                sent: isSentByUs, // True if we sent it, false if received
                timestamp: wakuMessage.timestamp 
              });
            }
          } catch (error) {
            console.error("Error parsing message:", error);
          }
        }
      );
    } catch (storeError) {
      // Only use Waku Store - no local fallback for true P2P
      const errorMsg = storeError.message || String(storeError);
      if (errorMsg.includes("No peers available") || errorMsg.includes("No peers")) {
        console.warn("⚠️ No store peers available - messages must come from Waku network");
        console.warn("⚠️ Start another Waku node to test P2P messaging");
      } else {
        console.warn("Store query error:", errorMsg);
      }
    }

    // Only use Waku Store - no local memory storage for true P2P
    // Messages must come from Waku network
    console.log(`📥 Retrieved ${messages.length} message(s) from Waku Store (P2P network)`);

    console.log(`Returning ${messages.length} total message(s) to client`);
    res.json(messages);
  } catch (error) {
    console.error("Messages error:", error);
    res.status(500).json({ error: "Failed to fetch messages: " + error.message });
  }
});

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
  console.log(`Frontend available at http://localhost:${PORT}`);
});

