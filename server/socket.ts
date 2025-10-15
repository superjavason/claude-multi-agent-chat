import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { parse } from 'url';
import next from 'next';
import { EventType, WebSocketMessage, AgentActivity, ThoughtProcess, ToolCall, StreamEvent } from '@/lib/types';

// Import proxy configuration at the very beginning
import '@/lib/proxy-config';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3001', 10);

const app = next({ dev, hostname, port: 3000 });
const handle = app.getRequestHandler();

export class WebSocketServer {
  private io: SocketIOServer;
  private sessions: Map<string, any> = new Map();
  private messageQueue: Map<string, WebSocketMessage[]> = new Map();

  constructor(server: any) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        methods: ['GET', 'POST'],
        credentials: true,
      },
      pingTimeout: 60000,
      pingInterval: 25000,
    });

    this.setupEventHandlers();
    this.startHeartbeat();
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`Client connected: ${socket.id}`);
      
      const sessionId = socket.handshake.query.sessionId as string || socket.id;
      this.sessions.set(sessionId, { socket, connectedAt: new Date() });
      
      // Initialize message queue for this session
      if (!this.messageQueue.has(sessionId)) {
        this.messageQueue.set(sessionId, []);
      }

      // Send any queued messages
      const queuedMessages = this.messageQueue.get(sessionId);
      if (queuedMessages && queuedMessages.length > 0) {
        queuedMessages.forEach(msg => socket.emit(msg.type, msg.payload));
        this.messageQueue.set(sessionId, []); // Clear queue after sending
      }

      // Handle incoming events
      socket.on(EventType.USER_MESSAGE, (data) => {
        this.handleUserMessage(sessionId, data);
      });

      socket.on(EventType.TASK_CREATED, (data) => {
        this.broadcastToSession(sessionId, EventType.TASK_CREATED, data);
      });

      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
        this.sessions.delete(sessionId);
      });

      socket.on('error', (error) => {
        console.error(`Socket error for session ${sessionId}:`, error);
        this.sendToSession(sessionId, EventType.ERROR, { message: error.message });
      });

      // Send initial connection success
      socket.emit(EventType.CONNECTED, {
        sessionId,
        message: 'Connected to Multi-Agent Chat System',
      });
    });
  }

  private async handleUserMessage(sessionId: string, data: any) {
    console.log(`[${sessionId}] Received user message:`, data);
    
    try {
      // Send processing notification
      this.sendToSession(sessionId, EventType.ASSISTANT_MESSAGE, {
        status: 'processing',
        message: 'Message received, processing...',
      });

      // Call the chat API to process the message
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: data.content,
          sessionId: sessionId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to process message');
      }

      const result = await response.json();
      console.log(`[${sessionId}] Chat API response received`);
      
      // Extract and send the response data to the client
      if (result.success && result.response) {
        const agentResponse = result.response;
        
        // Send thought process if available
        if (agentResponse.thoughtProcess) {
          console.log(`[${sessionId}] Sending thought process to client`);
          this.sendAgentThinking(sessionId, agentResponse.thoughtProcess);
        }
        
        // Send tool calls if available
        if (agentResponse.toolCalls && agentResponse.toolCalls.length > 0) {
          console.log(`[${sessionId}] Sending ${agentResponse.toolCalls.length} tool calls to client`);
          agentResponse.toolCalls.forEach((toolCall: ToolCall) => {
            this.sendToolCalling(sessionId, toolCall);
          });
        }
        
        // Send subtask information if available
        if (agentResponse.subTasks && agentResponse.subTasks.length > 0) {
          console.log(`[${sessionId}] Processing ${agentResponse.subTasks.length} subtasks`);
          // You can add more detailed subtask handling here if needed
        }
        
        // Send the final response
        console.log(`[${sessionId}] Sending final response to client`);
        this.sendAgentResponse(sessionId, agentResponse);
      } else {
        throw new Error('Invalid response from Chat API');
      }
      
    } catch (error) {
      console.error(`[${sessionId}] Error processing message:`, error);
      this.sendError(sessionId, error as Error);
    }
  }

  private startHeartbeat() {
    setInterval(() => {
      this.sessions.forEach((session, sessionId) => {
        if (session.socket.connected) {
          session.socket.emit('heartbeat', { timestamp: new Date() });
        }
      });
    }, 30000);
  }

  // Public methods for sending events

  public sendAgentThinking(sessionId: string, thoughtProcess: ThoughtProcess) {
    this.sendToSession(sessionId, EventType.AGENT_THINKING, thoughtProcess);
  }

  public sendAgentDecision(sessionId: string, decision: any) {
    this.sendToSession(sessionId, EventType.AGENT_DECISION, decision);
  }

  public sendAgentResponse(sessionId: string, response: any) {
    this.sendToSession(sessionId, EventType.AGENT_RESPONSE, response);
  }

  public sendToolCalling(sessionId: string, toolCall: ToolCall) {
    this.sendToSession(sessionId, EventType.TOOL_CALLING, toolCall);
  }

  public sendToolExecuting(sessionId: string, toolCall: ToolCall) {
    this.sendToSession(sessionId, EventType.TOOL_EXECUTING, toolCall);
  }

  public sendToolResult(sessionId: string, result: any) {
    this.sendToSession(sessionId, EventType.TOOL_RESULT, result);
  }

  public streamToken(sessionId: string, token: string) {
    this.sendToSession(sessionId, EventType.STREAM_TOKEN, { token });
  }

  public streamEnd(sessionId: string) {
    this.sendToSession(sessionId, EventType.STREAM_END, {});
  }

  public sendAgentActivity(sessionId: string, activity: AgentActivity) {
    this.sendToSession(sessionId, EventType.AGENT_THINKING, activity);
  }

  public sendError(sessionId: string, error: Error | string) {
    const errorMessage = error instanceof Error ? error.message : error;
    this.sendToSession(sessionId, EventType.ERROR, { error: errorMessage });
  }

  private sendToSession(sessionId: string, eventType: EventType, payload: any) {
    const session = this.sessions.get(sessionId);
    
    if (session && session.socket.connected) {
      session.socket.emit(eventType, payload);
    } else {
      // Queue message if session is not connected
      const queue = this.messageQueue.get(sessionId) || [];
      queue.push({
        type: eventType,
        payload,
        timestamp: new Date(),
        sessionId,
      });
      this.messageQueue.set(sessionId, queue);
      
      // Limit queue size to prevent memory issues
      if (queue.length > 100) {
        queue.shift();
      }
    }
  }

  private broadcastToSession(sessionId: string, eventType: EventType, payload: any) {
    // Broadcast to all sockets in the session room
    this.io.to(sessionId).emit(eventType, payload);
  }

  public getSessionMetrics(sessionId: string) {
    const session = this.sessions.get(sessionId);
    if (!session) return null;
    
    return {
      connected: session.socket.connected,
      connectedAt: session.connectedAt,
      queuedMessages: this.messageQueue.get(sessionId)?.length || 0,
    };
  }

  public getAllSessions() {
    return Array.from(this.sessions.keys());
  }
}

// Standalone WebSocket server setup
if (require.main === module) {
  app.prepare().then(() => {
    const server = createServer((req, res) => {
      const parsedUrl = parse(req.url!, true);
      handle(req, res, parsedUrl);
    });

    const wsServer = new WebSocketServer(server);

    server.listen(port, () => {
      console.log(`> WebSocket server ready on http://${hostname}:${port}`);
    });

    // Export for use in other modules
    (global as any).wsServer = wsServer;
  });
}

export default WebSocketServer;
