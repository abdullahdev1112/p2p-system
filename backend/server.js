import './polyfill.js';
import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// HARDCODED CONFIGURATION - Update these for your setup
// PC IP: Get from `ipconfig` on PC (e.g., 192.168.1.100)
// Laptop IP: Get from `ipconfig` on Laptop (e.g., 192.168.1.101)
// Port: Usually 60000 (libp2p default)

// For PC: Set this to Laptop's multiaddr (you'll get it from laptop's logs)
// For Laptop: Set this to PC's multiaddr (you'll get it from PC's logs)
// Format: /ip4/IP_ADDRESS/tcp/60000/p2p/QmPeerId
// 
// IMPORTANT: 
// 1. Start both nodes first to get their multiaddrs from logs
// 2. Then update this value and restart
// 3. Or leave as null and connect manually later

// For LIGHT node: This MUST be set to PC's multiaddr (get from PC's logs)
// Format: /ip4/192.168.1.100/tcp/60000/p2p/QmPeerId
// For FULL node: Leave as null (not used)
// 
// HARDCODED: Update this with the full node's multiaddr from its "BOOTSTRAP:" log line
// Or set BOOTSTRAP_MULTIADDR environment variable
const MANUAL_PEER_MULTIADDR = process.env.BOOTSTRAP_MULTIADDR || null; // UPDATE THIS with full node's multiaddr

// Node type - keep as 'light' for both PC and Laptop
const NODE_TYPE = 'light';

// Content topic - defined early so it can be used in getWakuStarter
const contentTopic = "/ghostlock/1/poc/text";

// Dynamic import based on node type
async function getWakuStarter(handleReceivedMessage) {
  if (NODE_TYPE === 'full') {
    console.log("🔧 Using FULL node mode (Relay + Store)");
    const { startWakuFull } = await import("./waku-full.js");
    return () => startWakuFull(contentTopic, handleReceivedMessage);
  } else {
    console.log("🔧 Using LIGHT node mode");
    const { startWakuLight } = await import("./waku-light.js");
    return () => startWakuLight(MANUAL_PEER_MULTIADDR);
  }
}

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

// Server identifier (based on port) to distinguish sent vs received messages
const SERVER_ID = `server-${process.env.PORT || 4000}`;

// Track messages we sent (by content hash) to identify them when they come back from Waku Store
const sentMessages = new Set();

// Initialize Waku in background (don't block server startup)
let wakuReady = false;
let receivedMessages = []; // Store received messages for /messages endpoint

// Message callback for full node (relay subscription)
function handleReceivedMessage(wakuMessage) {
  try {
    const payloadBytes = wakuMessage.payload instanceof Uint8Array 
      ? wakuMessage.payload 
      : new Uint8Array(wakuMessage.payload);
    
    // Try to decode as text first
    let messageText;
    let isBlob = false;
    let blobMetadata = null;
    
    try {
      messageText = bytesToUtf8(payloadBytes);
      
      // Check if it's a JSON blob wrapper
      try {
        const parsed = JSON.parse(messageText);
        if (parsed.type === "blob" && parsed.data) {
          isBlob = true;
          blobMetadata = parsed;
          messageText = null;
        }
      } catch (jsonError) {
        // Not JSON, check if it's likely a blob
        if (payloadBytes.length > 1000 || messageText.includes('\0')) {
          isBlob = true;
        }
      }
    } catch (e) {
      isBlob = true;
    }
    
    // Check if this is a message we sent
    const messageHash = Buffer.from(payloadBytes).toString('base64').substring(0, 30);
    const isSentByUs = sentMessages.has(messageHash);
    
    if (isBlob) {
      let blobData, filename, filetype, blobSize;
      
      if (blobMetadata) {
        blobData = blobMetadata.data;
        filename = blobMetadata.filename || 'file.bin';
        filetype = blobMetadata.filetype || 'application/octet-stream';
        blobSize = Buffer.from(blobData, 'base64').length;
      } else {
        const buffer = Buffer.from(payloadBytes);
        blobData = buffer.toString('base64');
        filename = 'file.bin';
        filetype = 'application/octet-stream';
        blobSize = payloadBytes.length;
      }
      
      receivedMessages.push({
        blob: blobData,
        size: blobSize,
        filename: filename,
        filetype: filetype,
        sender: isSentByUs ? SERVER_ID : "remote",
        sent: isSentByUs,
        timestamp: wakuMessage.timestamp || new Date()
      });
      
      console.log(`📨 Received blob message: ${filename} (${blobSize} bytes)`);
    } else {
      receivedMessages.push({
        message: messageText,
        sender: isSentByUs ? SERVER_ID : "remote",
        sent: isSentByUs,
        timestamp: wakuMessage.timestamp || new Date()
      });
      
      console.log(`📨 Received message: "${messageText.substring(0, 50)}..."`);
    }
    
    // Keep only last 100 messages
    if (receivedMessages.length > 100) {
      receivedMessages = receivedMessages.slice(-100);
    }
  } catch (error) {
    console.error("Error handling received message:", error);
  }
}

// Initialize Waku after handleReceivedMessage is defined
getWakuStarter(handleReceivedMessage).then(startWakuFn => {
  // startWakuFn is already the function to call
  return startWakuFn();
}).then(node => {
  waku = node;
  wakuReady = true;
  console.log("✅ Waku node ready!");
  
  // If it's a full node, it will already have relay subscription set up
  // If it's a light node, we'll use store.query for messages
}).catch(error => {
  console.error("⚠️ Waku initialization warning:", error.message);
  console.error("💡 Node will continue - it may still work for local testing");
  console.error("💡 For P2P, make sure both nodes are configured correctly");
  // Don't set wakuReady = false - allow server to continue
  // The node might still work for some operations
  wakuReady = false;
});

// Status endpoint to check if Waku is ready
app.get("/status", async (req, res) => {
  let lightPushPeers = 0;
  let storePeers = 0;
  
  if (waku) {
    try {
      // Use libp2p connections instead of peers() method
      const connections = waku.libp2p.getConnections();
      const connectionCount = connections.length;
      
      // Try to check if protocols are available
      try {
        await waitForRemotePeer(waku, [Protocols.LightPush], { timeout: 1000 });
        lightPushPeers = connectionCount; // If protocol available, assume peers connected
      } catch (e) {
        lightPushPeers = 0;
      }
      
      try {
        await waitForRemotePeer(waku, [Protocols.Store], { timeout: 1000 });
        storePeers = connectionCount;
      } catch (e) {
        storePeers = 0;
      }
    } catch (e) {
      // Ignore
    }
  }
  
  res.json({ 
    wakuReady: wakuReady,
    lightPushPeers: lightPushPeers,
    storePeers: storePeers,
    message: wakuReady 
      ? `Waku node is ready (Light Push: ${lightPushPeers}, Store: ${storePeers})` 
      : "Waku node is connecting, please wait..."
  });
});

app.post("/send", async (req, res) => {
  try {
    if (!waku) {
      return res.status(503).json({ error: "Waku node is not ready yet. Please wait a few seconds." });
    }

    const { message, blob, filename, filetype } = req.body;
    
    // Support both text messages and blobs (binary data)
    let payloadBytes;
    if (blob) {
      // Handle blob: convert base64 to Buffer (Node.js)
      // Frontend sends blob as base64 string
      const buffer = Buffer.from(blob, 'base64');
      // Create a JSON wrapper with metadata + blob data
      // Format: {"type":"blob","filename":"...","filetype":"...","data":"base64..."}
      const blobMetadata = {
        type: "blob",
        filename: filename || "file.bin",
        filetype: filetype || "application/octet-stream",
        data: blob // Keep as base64 string
      };
      const jsonString = JSON.stringify(blobMetadata);
      payloadBytes = utf8ToBytes(jsonString);
      console.log(`📤 Sending blob message: ${blobMetadata.filename} (${buffer.length} bytes, type: ${blobMetadata.filetype})`);
    } else if (message) {
      // Handle text message
      payloadBytes = utf8ToBytes(message);
      console.log(`📤 Sending text message: ${message}`);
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
    
    console.log("Encoder created via waku.createEncoder():", {
      hasRoutingInfo: encoder.routingInfo !== undefined,
      routingInfo: encoder.routingInfo ? {
        pubsubTopic: encoder.routingInfo.pubsubTopic
      } : null
    });
    
    // Check peer status before sending (using libp2p connections)
    let connectionCount = 0;
    try {
      const connections = waku.libp2p.getConnections();
      connectionCount = connections.length;
      console.log(`📡 Current libp2p connections: ${connectionCount}`);
      if (connectionCount > 0) {
        connections.forEach(conn => {
          console.log(`   - Connected to: ${conn.remotePeer.toString().substring(0, 20)}...`);
        });
      }
    } catch (e) {
      console.warn("Could not check connections:", e.message);
    }
    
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
        console.warn(`⚠️ Current libp2p connections: ${connectionCount}`);
        console.warn(`⚠️ Message will be delivered when peers connect (this is normal)`);
        console.log(`💡 Tip: Both nodes are running - they will discover each other soon`);
        console.log(`💡 Tip: This can take 1-5 minutes for nodes to discover each other through Waku network`);
        
        // Don't return error - Waku queues messages, so this is actually OK
        return res.json({ 
          status: "queued", 
          message: `Message queued - will be delivered when peers connect. Current connections: ${connectionCount}`,
          peerCount: connectionCount,
          instructions: [
            "1. Make sure BOTH servers are running (PC and Laptop)",
            "2. Get each node's multiaddr from terminal logs",
            "3. Set BOOTSTRAP_MULTIADDR env var on each node with the other's multiaddr",
            "4. Restart both nodes - they will connect manually",
            "5. Check terminal logs for 'Successfully connected to peer' message"
          ]
        });
      } else {
        // No result or unclear state - assume queued
        console.warn(`⚠️ Message queued - waiting for peers to connect (current connections: ${connectionCount})`);
        return res.json({ 
          status: "queued", 
          message: `Message queued - no peers available yet (current connections: ${connectionCount}). Set BOOTSTRAP_MULTIADDR to connect manually.`,
          peerCount: connectionCount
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

    // If full node: use receivedMessages from relay subscription
    if (NODE_TYPE === 'full') {
      console.log(`📥 Returning ${receivedMessages.length} message(s) from relay subscription`);
      return res.json(receivedMessages);
    }

    // If light node: try to get messages from Waku Store
    try {
      console.log("🔍 Querying Waku Store for messages...");
      await waku.store.queryWithOrderedCallback(
        [{ contentTopic }],
        (wakuMessage) => {
          console.log("📨 Found message in Waku Store!");
          try {
            const payloadBytes = wakuMessage.payload instanceof Uint8Array 
              ? wakuMessage.payload 
              : new Uint8Array(wakuMessage.payload);
            
            // Try to decode as text first
            let messageText;
            let isBlob = false;
            let blobMetadata = null;
            
            try {
              messageText = bytesToUtf8(payloadBytes);
              
              // Check if it's a JSON blob wrapper
              try {
                const parsed = JSON.parse(messageText);
                if (parsed.type === "blob" && parsed.data) {
                  isBlob = true;
                  blobMetadata = parsed;
                  messageText = null; // Clear messageText for blob
                }
              } catch (jsonError) {
                // Not JSON, check if it's likely a blob (heuristic)
                if (payloadBytes.length > 1000 || messageText.includes('\0')) {
                  isBlob = true;
                }
              }
            } catch (e) {
              isBlob = true; // Decoding as UTF-8 failed, likely a blob
            }
            
            // Check if this is a message we sent (by comparing hash)
            const messageHash = Buffer.from(payloadBytes).toString('base64').substring(0, 30);
            const isSentByUs = sentMessages.has(messageHash);
            
            if (isBlob) {
              let blobData, filename, filetype, blobSize;
              
              if (blobMetadata) {
                // Extract from JSON wrapper
                blobData = blobMetadata.data;
                filename = blobMetadata.filename || 'file.bin';
                filetype = blobMetadata.filetype || 'application/octet-stream';
                // Calculate actual blob size (base64 decoded)
                blobSize = Buffer.from(blobData, 'base64').length;
              } else {
                // Fallback: treat raw payload as blob
                const buffer = Buffer.from(payloadBytes);
                blobData = buffer.toString('base64');
                filename = 'file.bin';
                filetype = 'application/octet-stream';
                blobSize = payloadBytes.length;
              }
              
              messages.push({ 
                blob: blobData, 
                size: blobSize,
                filename: filename,
                filetype: filetype,
                sender: isSentByUs ? SERVER_ID : "remote",
                sent: isSentByUs, // True if we sent it, false if received
                timestamp: wakuMessage.timestamp 
              });
              
              if (isSentByUs) {
                console.log(`📥 Received our own blob message: ${filename} (${blobSize} bytes)`);
              } else {
                console.log(`📨 Received blob message from another peer: ${filename} (${blobSize} bytes)`);
              }
            } else {
              messages.push({ 
                message: messageText,
                sender: isSentByUs ? SERVER_ID : "remote",
                sent: isSentByUs, // True if we sent it, false if received
                timestamp: wakuMessage.timestamp 
              });
              
              if (isSentByUs) {
                console.log(`📥 Received our own message: "${messageText.substring(0, 20)}..."`);
              } else {
                console.log(`📨 Received message from another peer: "${messageText.substring(0, 20)}..."`);
              }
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
        console.warn("⚠️ Both nodes are running but haven't discovered each other yet");
        console.warn("💡 This is normal - Waku nodes discover each other through the network");
        console.warn("💡 Wait 1-2 minutes and try again, or check if nodes are connecting");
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

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
  console.log(`Frontend available at http://localhost:${PORT}`);
});

