# LiveKit Call Forwarding POC

This POC demonstrates call forwarding functionality using LiveKit Agents with Twilio integration. The agent can transfer calls to a sales team when users request it.

## Features

- **Voice AI Assistant**: Responds to user queries and conversations
- **Call Transfer**: Transfers calls to sales team when requested
- **Twilio Integration**: Uses Twilio API for actual call forwarding
- **Error Handling**: Graceful error handling with logging

## Configuration

### Environment Variables

Make sure your `.env` file contains:

```env
# LiveKit Configuration
LIVEKIT_URL=wss://your-livekit-instance.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
```

### Phone Number Setup

1. Update the sales phone number in `src/agent.ts`:
   ```typescript
   const salesPhoneNumber = '+380501234567'; // Change to your actual Ukrainian number
   ```

2. Configure a Twilio phone number for outbound calls (or update the `getDefaultFromNumber()` method in `transfer-service.ts`)

## Usage

### Trigger Phrases

The agent will transfer calls when users say:
- "transfer me to sales"
- "connect me to sales"
- "I want to talk to sales"
- Similar variations

### Running the Agent

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the project:
   ```bash
   npm run build
   ```

3. Download required models:
   ```bash
   npm run download-files
   ```

4. Run in development:
   ```bash
   npm run dev
   ```

5. Run in production:
   ```bash
   npm run start
   ```

## How It Works

1. **User Request**: User says "transfer me to sales"
2. **Agent Processing**: The agent's LLM recognizes the transfer intent
3. **Tool Execution**: The `transferCall` tool is executed
4. **Twilio API**: A new outbound call is made to the sales number
5. **User Notification**: Agent informs user that transfer is in progress

## File Structure

- `src/agent.ts` - Main agent class with transfer tool
- `src/transfer-service.ts` - Twilio integration service
- `src/main.ts` - Agent server configuration

## Logging

Transfer attempts and results are logged to the console with:
- Transfer requests and reasons
- Success/failure status
- Call SIDs for tracking
- Error messages for troubleshooting

## Testing

To test the transfer functionality:

1. Connect to the agent via a telephony interface
2. Say "Hello, transfer me to sales"
3. Check console logs for transfer execution
4. Verify that the sales number receives a call

## Limitations

- This is a basic POC implementation
- Production deployments should include:
  - Proper conference calling for warm transfers
  - More robust error handling
  - Call state monitoring
  - Security validations
  - Rate limiting

## Troubleshooting

- Check Twilio console for call logs
- Verify phone number format (+380XXXXXXXXX for Ukraine)
- Ensure Twilio account has sufficient balance
- Check console logs for detailed error messages
