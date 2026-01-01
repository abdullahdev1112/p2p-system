import { createNode, waitForRemotePeer, Protocols } from "@waku/sdk";

/**
 * Creates a FULL Waku node with Relay + Store capabilities
 * This node can accept inbound connections and act as a bootstrap peer
 * 
 * Use this on PC (the anchor node)
 * 
 * Based on imp.md working pattern:
 * - Full node uses relay.subscribe() to receive messages
 * - Light node uses lightPush.send() to send messages
 */
export async function startWakuFull(contentTopic, messageCallback) {
  console.log("🚀 Creating FULL Waku node (Relay + Store)...");
  
  try {
    // Try to create full node (if createNode exists)
    const node = await createNode({
      defaultBootstrap: false, // Don't use public bootstrap - we'll connect manually
      libp2p: {
        addresses: {
          listen: ["/ip4/0.0.0.0/tcp/0"] // Listen on all interfaces, random port
        }
      }
    });
  
    await node.start();
    console.log("✅ Full Waku node started");
    
    // Get the node's multiaddr (for other nodes to bootstrap to)
    const addresses = await node.libp2p.getMultiaddrs();
    console.log("📡 Full node listening on:");
    addresses.forEach(addr => {
      console.log(`   ${addr.toString()}`);
    });
    
    // Extract the TCP multiaddr (for bootstrap)
    const tcpAddr = addresses.find(addr => {
      const str = addr.toString();
      return str.includes('/ip4/') && str.includes('/tcp/');
    });
    
    if (tcpAddr) {
      const peerId = node.libp2p.peerId.toString();
      const bootstrapMultiaddr = `${tcpAddr.toString()}/p2p/${peerId}`;
      console.log(`\n🔗 SHARE THIS MULTIADDR WITH LAPTOP:`);
      console.log(`   ${bootstrapMultiaddr}\n`);
    }
    
    // Wait for a peer to connect
    console.log("⏳ Waiting for peer to connect...");
    await waitForRemotePeer(node);
    console.log("🤝 Peer connected!");
    
    // Set up relay subscription to receive messages (as per imp.md)
    if (contentTopic && messageCallback) {
      console.log(`👂 Subscribing to content topic: ${contentTopic}`);
      const decoder = node.createDecoder(contentTopic);
      
      await node.relay.subscribe([decoder], (wakuMessage) => {
        console.log("📩 RECEIVED MESSAGE via Relay!");
        messageCallback(wakuMessage);
      });
      
      console.log("✅ Relay subscription active - ready to receive messages");
    }
    
    // Start periodic status checking
    setInterval(async () => {
      try {
        const connections = node.libp2p.getConnections();
        console.log(`📊 Full node: ${connections.length} peer(s) connected`);
        
        if (connections.length > 0) {
          connections.forEach(conn => {
            console.log(`   - Connected to: ${conn.remotePeer.toString().substring(0, 20)}...`);
          });
        }
      } catch (error) {
        // Ignore errors
      }
    }, 30000); // Every 30 seconds
    
    return node;
  } catch (error) {
    if (error.message && (error.message.includes('createNode') || error.name === 'TypeError')) {
      console.error("❌ ERROR: createNode not available in this Waku SDK version");
      console.error("❌ Your Waku SDK may only support light nodes");
      console.error("💡 Solution: Both nodes will be light nodes - use manual peer connection");
      throw new Error("Full node not supported - falling back to light nodes");
    }
    throw error;
  }
}

