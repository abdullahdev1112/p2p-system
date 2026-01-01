# Ghost Lock POC - Setup Instructions

## Prerequisites

- Node.js 20+ installed
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

1. Start the backend server:
```bash
npm start
```

Or:
```bash
node backend/server.js
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

## How to Test

### Test Scenario 1: Single Instance
1. Open the app in your browser
2. Enter a message and PIN (e.g., "Hello World", PIN: "1234")
3. Click "Send Encrypted Message"
4. Enter the same PIN in the decrypt field
5. Click "Load Messages"
6. You should see your decrypted message

### Test Scenario 2: Multiple Instances (P2P)
1. Start the backend server
2. Open two browser windows/tabs to `http://localhost:3000`
3. In Window 1: Send a message with PIN "1234"
4. In Window 2: Enter PIN "1234" and click "Load Messages"
5. You should see the message from Window 1 (via Waku network)

### Test Scenario 3: Offline Message Retrieval
1. Send a message
2. Wait a few seconds (for Waku Store to persist)
3. Restart the backend server
4. Load messages - you should still see the previous message

## API Endpoints

- `POST /send` - Send an encrypted message
  ```json
  {
    "message": "Your message",
    "pin": "1234"
  }
  ```

- `GET /messages` - Retrieve all encrypted messages from Waku Store

- `POST /decrypt` - Decrypt a message payload
  ```json
  {
    "payload": { "iv": "...", "data": "...", "tag": "..." },
    "pin": "1234"
  }
  ```

## Troubleshooting

- **Waku node not connecting**: Wait a few seconds for the Waku node to bootstrap and connect to peers
- **Messages not appearing**: Make sure you're using the correct PIN
- **Port already in use**: Change the PORT in `backend/server.js` or set `PORT=3001 npm start`

