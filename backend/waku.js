import { createLightNode, waitForRemotePeer, Protocols } from "@waku/sdk";

export async function startWaku() {
  const node = await createLightNode({ defaultBootstrap: true });
  await node.start();
  console.log("Waku node started, connecting to peers...");

  // Wait for Light Push peers with timeout (but don't fail if timeout)
  try {
    // Set a timeout of 20 seconds
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Timeout waiting for Light Push peers")), 20000)
    );
    
    await Promise.race([
      waitForRemotePeer(node, [Protocols.LightPush]),
      timeoutPromise
    ]);
    
    console.log("✅ Waku node ready - connected to Light Push peers");
  } catch (error) {
    console.warn("⚠️ Warning: Could not connect to Light Push peers within timeout");
    console.warn("⚠️ Node will continue - peers may connect later, or you can try sending messages anyway");
    // Continue anyway - the node is still usable, peers might connect later
  }

  // Also wait for Store peers (needed to retrieve messages)
  try {
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Timeout waiting for Store peers")), 20000)
    );
    
    await Promise.race([
      waitForRemotePeer(node, [Protocols.Store]),
      timeoutPromise
    ]);
    
    console.log("✅ Waku node ready - connected to Store peers");
  } catch (error) {
    console.warn("⚠️ Warning: Could not connect to Store peers within timeout");
    console.warn("⚠️ You won't be able to retrieve messages until Store peers connect");
  }

  console.log("✅ Waku node is ready to use");
  return node;
}

