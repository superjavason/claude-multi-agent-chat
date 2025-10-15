'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { EventType, ThoughtProcess, ToolCall } from '@/lib/types';
import SocketManager from '@/lib/websocket/socketManager';

const WEBSOCKET_URL = process.env.NEXT_PUBLIC_WEBSOCKET_URL || 'http://localhost:3001';

export function useWebSocket() {
  const [connected, setConnected] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const socketRef = useRef<Socket | null>(null);
  const listenersRef = useRef<Map<EventType, Set<Function>>>(new Map());
  const mountedRef = useRef(false);
  const socketManager = useRef(SocketManager.getInstance());

  useEffect(() => {
    // Prevent multiple initialization in development
    if (mountedRef.current) {
      return;
    }
    mountedRef.current = true;

    // Get or create socket connection from singleton
    const socket = socketManager.current.connect(WEBSOCKET_URL);
    socketRef.current = socket;

    // Connection handlers
    const handleConnect = () => {
      console.log('Hook: WebSocket connected');
      setConnected(true);
      setSessionId(socket.id || socketManager.current.getSessionId());
    };

    const handleDisconnect = (reason: string) => {
      console.log('Hook: WebSocket disconnected:', reason);
      setConnected(false);
    };

    // Add listeners
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    // Check if already connected
    if (socket.connected) {
      handleConnect();
    }

    // Event forwarding
    const eventListeners = new Map<EventType, (data: any) => void>();
    
    Object.values(EventType).forEach(eventType => {
      const handler = (data: any) => {
        console.log(`[WebSocket Hook] Received event: ${eventType}`, data);
        const listeners = listenersRef.current.get(eventType);
        if (listeners) {
          console.log(`[WebSocket Hook] Forwarding to ${listeners.size} listener(s)`);
          listeners.forEach(listener => listener(data));
        } else {
          console.log(`[WebSocket Hook] No listeners registered for ${eventType}`);
        }
      };
      eventListeners.set(eventType, handler);
      socket.on(eventType, handler);
    });

    // Cleanup on unmount
    return () => {
      console.log('Hook: Cleaning up WebSocket listeners');
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      
      // Remove event listeners
      eventListeners.forEach((handler, eventType) => {
        socket.off(eventType, handler);
      });
      
      mountedRef.current = false;
      // Don't disconnect the socket here, let the singleton manage it
    };
  }, []); // Empty dependency array - only run once

  // Send user message
  const sendMessage = useCallback(async (message: string) => {
    if (!socketRef.current) {
      throw new Error('WebSocket not connected');
    }

    return new Promise<void>((resolve, reject) => {
      socketRef.current!.emit(EventType.USER_MESSAGE, {
        content: message,
        timestamp: new Date().toISOString(),
      }, (response: any) => {
        if (response?.error) {
          reject(new Error(response.error));
        } else {
          resolve();
        }
      });
    });
  }, []);

  // Subscribe to events
  const subscribe = useCallback((eventType: EventType, listener: Function) => {
    if (!listenersRef.current.has(eventType)) {
      listenersRef.current.set(eventType, new Set());
    }
    listenersRef.current.get(eventType)!.add(listener);

    // Return unsubscribe function
    return () => {
      const listeners = listenersRef.current.get(eventType);
      if (listeners) {
        listeners.delete(listener);
      }
    };
  }, []);

  // Convenience methods for common events
  const onAgentThinking = useCallback((listener: (data: ThoughtProcess) => void) => {
    return subscribe(EventType.AGENT_THINKING, listener);
  }, [subscribe]);

  const onAgentResponse = useCallback((listener: (data: any) => void) => {
    return subscribe(EventType.AGENT_RESPONSE, listener);
  }, [subscribe]);

  const onToolCall = useCallback((listener: (data: ToolCall) => void) => {
    return subscribe(EventType.TOOL_CALLING, listener);
  }, [subscribe]);

  const onToolResult = useCallback((listener: (data: any) => void) => {
    return subscribe(EventType.TOOL_RESULT, listener);
  }, [subscribe]);

  const onStreamToken = useCallback((listener: (data: { token: string }) => void) => {
    return subscribe(EventType.STREAM_TOKEN, listener);
  }, [subscribe]);

  const onError = useCallback((listener: (error: string) => void) => {
    return subscribe(EventType.ERROR, (data: { error?: string; message?: string }) => {
      listener(data.error || data.message || 'Unknown error');
    });
  }, [subscribe]);

  // Emit custom events
  const emit = useCallback((eventType: EventType, data: any) => {
    if (!socketRef.current) {
      console.error('WebSocket not connected');
      return;
    }
    socketRef.current.emit(eventType, data);
  }, []);

  return {
    connected,
    sessionId,
    sendMessage,
    subscribe,
    onAgentThinking,
    onAgentResponse,
    onToolCall,
    onToolResult,
    onStreamToken,
    onError,
    emit,
  };
}
