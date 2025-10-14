import { io, Socket } from 'socket.io-client';
import { EventType } from '@/lib/types';

class SocketManager {
  private static instance: SocketManager;
  private socket: Socket | null = null;
  private connected: boolean = false;
  private sessionId: string;
  
  private constructor() {
    this.sessionId = `session-${Date.now()}`;
  }
  
  public static getInstance(): SocketManager {
    if (!SocketManager.instance) {
      SocketManager.instance = new SocketManager();
    }
    return SocketManager.instance;
  }
  
  public connect(url: string): Socket {
    // If already connected, return existing socket
    if (this.socket?.connected) {
      console.log('Socket already connected, reusing existing connection');
      return this.socket;
    }
    
    // If socket exists but not connected, remove old listeners
    if (this.socket) {
      console.log('Removing old socket listeners');
      this.socket.removeAllListeners();
      this.socket.disconnect();
    }
    
    console.log('Creating new socket connection...');
    this.socket = io(url, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      autoConnect: true,
      query: {
        sessionId: this.sessionId,
      },
    });
    
    // Set up base connection handlers
    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
      this.connected = true;
    });
    
    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.connected = false;
    });
    
    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
    });
    
    return this.socket;
  }
  
  public getSocket(): Socket | null {
    return this.socket;
  }
  
  public isConnected(): boolean {
    return this.connected && this.socket?.connected === true;
  }
  
  public disconnect(): void {
    if (this.socket) {
      console.log('Disconnecting socket...');
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
  }
  
  public getSessionId(): string {
    return this.sessionId;
  }
}

export default SocketManager;
