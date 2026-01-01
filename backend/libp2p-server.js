/**
 * Direct libp2p P2P Server - Simple, Serverless, Bidirectional
 * 
 * Uses libp2p directly (no Waku) for:
 * - Direct P2P messaging
 * - Public key = user address
 * - Private key = device authentication
 * - Simple store/fetch
 * - Bidirectional messaging
 */

import './polyfill.js';
import express from "express";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { createLibp2p } from 'libp2p';
import { tcp } from '@libp2p/tcp';
import { noise } from '@chainsafe/libp2p-noise';
import { mplex } from '@libp2p/mplex';
import { gossipsub } from '@chainsafe/libp2p-gossipsub';
import { bootstrap } from '@libp2p/bootstrap';
import { kadDHT } from '@libp2p/kad-dht';
import { multiaddr } from '@multiformats/multiaddr';
import { createEd25519PeerId } from '@libp2p/peer-id-factory';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// CORS
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.use(express.json());
app.use(express.static(join(__dirname, "../frontend")));

// Store messages (simple in-memory for now)
const messageStore = [];
const sentMessages = new Set(); // Track by message hash

// Generate or load peer identity (public/private key pair)
let peerId = null;
let libp2pNode = null;

// Topic for messaging
const TOPIC = '/p2p-chat/1.0.0';

async function createPeerIdentity() {
  // Generate new peer ID (includes public/private key pair)
  peerId = await createEd25519PeerId();
  
  console.log("🔑 Generated Peer Identity:");
  console.log(`   Public Key (Address): ${peerId.toString()}`);
  console.log(`   Private Key: [stored on device - never shared]`);
  
  return peerId;
}

async function startLibp2pNode() {
  if (!peerId) {
    peerId = await createPeerIdentity();
  }

  // Create libp2p node with pubsub
  libp2pNode = await createLibp2p({
    peerId: peerId,
    addresses: {
      listen: ['/ip4/0.0.0.0/tcp/0'] // Listen on all interfaces, random port
    },
    transports: [tcp()],
    connectionEncryption: [noise()],
    streamMuxers: [mplex()],
    pubsub: gossipsub(), // Use GossipSub for pubsub
    peerDiscovery: [
      bootstrap({
        list: [
          // Add bootstrap nodes if needed, or leave empty for direct connection
        ]
      })
    ],
    dht: kadDHT() // DHT for peer discovery
  });

  await libp2pNode.start();
  
  console.log("✅ libp2p node started");
  console.log("📡 Listening on:");
  libp2pNode.getMultiaddrs().forEach(addr => {
    console.log(`   ${addr.toString()}`);
  });

  // Subscribe to topic
  await libp2pNode.pubsub.subscribe(TOPIC);
  
  // Handle incoming messages via pubsub
  libp2pNode.pubsub.addEventListener('message', (event) => {
    try {
      const message = event.detail;
      const senderId = message.from.toString();
      const data = new TextDecoder().decode(message.data);
      
      console.log(`📩 Received message from ${senderId.substring(0, 20)}...`);
      
      // Parse message
      const msgData = JSON.parse(data);
      const messageHash = Buffer.from(data).toString('base64').substring(0, 30);
      
      // Check if we sent this (by comparing hash)
      const isSentByUs = sentMessages.has(messageHash);
      
      messageStore.push({
        ...msgData,
        sender: senderId,
        senderPublicKey: senderId, // Public key is the address
        sent: isSentByUs,
        timestamp: new Date()
      });
      
      // Keep only last 100 messages
      if (messageStore.length > 100) {
        messageStore.shift();
      }
    } catch (e) {
      console.error("Error handling message:", e);
    }
  });

  console.log(`👂 Subscribed to topic: ${TOPIC}`);
  
  return libp2pNode;
}

// Initialize libp2p
let libp2pReady = false;
startLibp2pNode().then(() => {
  libp2pReady = true;
  console.log("✅ libp2p ready!");
}).catch(error => {
  console.error("❌ libp2p initialization error:", error);
  libp2pReady = false;
});

// Status endpoint
app.get("/status", (req, res) => {
  const connections = libp2pNode?.getConnections() || [];
  res.json({
    ready: libp2pReady,
    peerId: peerId?.toString(),
    publicKey: peerId?.toString(), // Public key is the address
    connections: connections.length,
    topic: TOPIC
  });
});

// Connect to peer endpoint
app.post("/connect", async (req, res) => {
  try {
    const { peerMultiaddr } = req.body;
    
    if (!peerMultiaddr) {
      return res.status(400).json({ error: "peerMultiaddr is required" });
    }

    const ma = multiaddr(peerMultiaddr);
    await libp2pNode.dial(ma);
    
    console.log(`✅ Connected to peer: ${peerMultiaddr}`);
    
    res.json({
      status: "connected",
      message: "Successfully connected to peer"
    });
  } catch (error) {
    console.error("Connection error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Send message endpoint
app.post("/send", async (req, res) => {
  try {
    if (!libp2pReady || !libp2pNode) {
      return res.status(503).json({ error: "libp2p node not ready" });
    }

    const { message, blob, filename, filetype } = req.body;
    
    // Prepare message data
    let messageData = {};
    
    if (blob) {
      messageData = {
        type: "blob",
        filename: filename || "file.bin",
        filetype: filetype || "application/octet-stream",
        data: blob, // Base64
        sender: peerId.toString() // Public key as sender address
      };
    } else if (message) {
      messageData = {
        type: "text",
        message: message,
        sender: peerId.toString() // Public key as sender address
      };
    } else {
      return res.status(400).json({ error: "Message or blob required" });
    }

    // Create message hash for tracking
    const messageJson = JSON.stringify(messageData);
    const messageHash = Buffer.from(messageJson).toString('base64').substring(0, 30);
    sentMessages.add(messageHash);

    // Publish to pubsub topic
    const messageBytes = new TextEncoder().encode(messageJson);
    await libp2pNode.pubsub.publish(TOPIC, messageBytes);
    
    console.log(`📤 Sent message via libp2p pubsub`);
    
    res.json({
      status: "sent",
      message: "Message sent via libp2p P2P network",
      sender: peerId.toString()
    });
  } catch (error) {
    console.error("Send error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Get messages endpoint
app.get("/messages", (req, res) => {
  try {
    // Return messages from store
    res.json(messageStore);
  } catch (error) {
    console.error("Messages error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Get peer info endpoint
app.get("/peer-info", (req, res) => {
  res.json({
    peerId: peerId?.toString(),
    publicKey: peerId?.toString(), // Public key is the address
    multiaddrs: libp2pNode?.getMultiaddrs().map(ma => ma.toString()) || [],
    connections: libp2pNode?.getConnections().length || 0
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
  console.log(`Frontend available at http://localhost:${PORT}`);
});

