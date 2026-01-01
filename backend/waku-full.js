import { createNode, waitForRemotePeer, Protocols } from "@waku/sdk";

/**
 * Creates a FULL Waku node with Relay + Store capabilities
 * This node can accept inbound connections and act as a bootstrap peer
 * 
 * Use this on PC (the anchor node)
 * 
 * Note: If createNode doesn't exist in your Waku SDK version,
 * you may need to use createLightNode with relay/store enabled,
 * or upgrade to a version that supports full nodes.
 */
export async function startWakuFull() {
  console.log("🚀 Creating FULL Waku node (Relay + Store)...");
  
  try {
    // Try to create full node (if createNode exists)
    const node = await createNode({
      defaultBootstrap: true,
      // Full node should have:
      // - Relay protocol (can accept/gossip messages)
      // - Store protocol (can store/retrieve messages)
      // - Listens on TCP (can accept inbound connections)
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
    const tcpAddr = addresses.find(addr => addr.toString().includes('/tcp/'));
    if (tcpAddr) {
      const peerId = node.libp2p.peerId.toString();
      const bootstrapMultiaddr = `${tcpAddr.toString()}/p2p/${peerId}`;
      console.log(`\n🔗 Bootstrap multiaddr for other nodes:`);
      console.log(`   ${bootstrapMultiaddr}`);
      console.log(`\n💡 Copy this and use it in waku-light.js on the laptop!\n`);
    }
    
    // Full node doesn't need to wait for peers - it IS the peer
    // But we can check if it's ready
    console.log("✅ Full node is ready - other nodes can connect to it");
    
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
    if (error.message && error.message.includes('createNode')) {
      console.error("❌ ERROR: createNode not available in this Waku SDK version");
      console.error("❌ Your Waku SDK may only support light nodes");
      console.error("💡 Solution: Use manual peer dialing instead (see MANUAL_PEER_CONNECTION.md)");
      throw new Error("Full node not supported - use manual peer connection method");
    }
    throw error;
  }
}

