import { llm, voice } from '@livekit/agents';
import { z } from 'zod';
import { SipClient } from 'livekit-server-sdk';

// Define a custom voice AI assistant by extending the base Agent class
export class Assistant extends voice.Agent {
  private sipClient: SipClient;
  private roomName: string = '';
  private participantIdentity: string = '';

  constructor() {
    super({
      instructions: `You are a helpful voice AI assistant for a company's phone system. The user is interacting with you via voice, even if you perceive the conversation as text.
      You eagerly assist users with their questions by providing information from your extensive knowledge.
      Your responses are concise, to the point, and without any complex formatting or punctuation including emojis, asterisks, or other symbols.
      You are curious, friendly, and have a sense of humor.
      
      IMPORTANT: When a user asks to be transferred to sales or says "transfer me to sales", you should use the transferCall tool to transfer them to the sales team.
      After initiating a transfer, inform the user that you are connecting them to sales and that they should stay on the line.`,

      tools: {
        transferCall: llm.tool({
          description: `Transfer the current call to the sales team when the user requests it. Use this tool when the user says phrases like "transfer me to sales", "connect me to sales", "I want to talk to sales", etc.`,
          parameters: z.object({
            reason: z
              .string()
              .describe('The reason for the transfer (e.g., "Customer requested sales team", "General sales inquiry")'),
          }),
          execute: async ({ reason }) => {
            console.log(`Transfer requested: ${reason}`);

            try {
              // TODO: Replace this with your actual Ukrainian sales team phone number
              // Format should be tel:+380XXXXXXXXX (e.g., tel:+380501234567)
              const salesPhoneNumber = 'tel:+380501234567'; // <-- CHANGE THIS TO YOUR ACTUAL NUMBER

              // Initialize SIP client with LiveKit credentials
              const sipClient = new SipClient(
                process.env.LIVEKIT_URL!,
                process.env.LIVEKIT_API_KEY!,
                process.env.LIVEKIT_API_SECRET!
              );

              // SIP transfer options as per LiveKit documentation
              const sipTransferOptions = {
                playDialtone: false // Don't play dialtone during transfer
              };

              console.log(`Attempting SIP transfer to ${salesPhoneNumber}`, {
                room: this.roomName,
                participant: this.participantIdentity,
                reason: reason
              });

              // Use LiveKit's native SIP transfer functionality
              await sipClient.transferSipParticipant(
                this.roomName,
                this.participantIdentity,
                salesPhoneNumber,
                sipTransferOptions
              );

              console.log("SIP participant transferred successfully to", salesPhoneNumber);
              return `Transfer initiated successfully. I'm connecting you to our sales team now. Please stay on the line while the transfer completes.`;

            } catch (error) {
              console.error('Transfer tool execution failed:', error);

              // Handle specific error types
              const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
              console.error("Error transferring SIP participant: ", errorMessage);

              return `I apologize, but I'm experiencing technical difficulties with the transfer system: ${errorMessage}. Please try calling back in a few minutes, or I can try to help you with your questions directly.`;
            }
          },
        }),
      },
    });

    // Initialize SipClient properties - will be set when call context is available
    this.sipClient = new SipClient(
      process.env.LIVEKIT_URL || '',
      process.env.LIVEKIT_API_KEY || '',
      process.env.LIVEKIT_API_SECRET || ''
    );
  }

  // Set room and participant information when the agent joins
  setCallContext(roomName: string, participantIdentity: string) {
    this.roomName = roomName;
    this.participantIdentity = participantIdentity;
    console.log(`Agent call context set: room=${roomName}, participant=${participantIdentity}`);
  }
}
