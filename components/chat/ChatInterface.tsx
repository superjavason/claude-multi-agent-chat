'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader2, Bot, User, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useWebSocket } from '@/lib/hooks/useWebSocket';
import { Message, AgentActivity, ThoughtProcess, ToolCall } from '@/lib/types';
import MessageList from './MessageList';
import AgentActivityPanel from './AgentActivityPanel';
import ThoughtProcessDisplay from './ThoughtProcessDisplay';
import ToolCallDisplay from './ToolCallDisplay';
import MetricsDisplay from './MetricsDisplay';

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [agentActivities, setAgentActivities] = useState<AgentActivity[]>([]);
  const [thoughtProcesses, setThoughtProcesses] = useState<ThoughtProcess[]>([]);
  const [toolCalls, setToolCalls] = useState<ToolCall[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeAgents, setActiveAgents] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { 
    connected, 
    sendMessage, 
    onAgentThinking, 
    onAgentResponse,
    onToolCall,
    onStreamToken,
    onError 
  } = useWebSocket();

  useEffect(() => {
    // Set up WebSocket event handlers
    const handleAgentThinking = (data: ThoughtProcess) => {
      console.log('[ChatInterface] Received agent thinking:', data);
      setThoughtProcesses(prev => [...prev, data]);
      setAgentActivities(prev => [...prev, {
        id: `thinking-${Date.now()}`,
        agentId: data.agentId,
        agentName: data.agentName,
        type: 'thinking',
        description: 'Processing request...',
        details: data,
        timestamp: data.timestamp,
      }]);
    };

    const handleAgentResponse = (data: any) => {
      console.log('[ChatInterface] Received agent response:', data);
      if (data.error) {
        setError(data.error);
        setIsLoading(false);
      } else {
        // Add assistant message
        const assistantMessage: Message = {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: data.result?.summary || data.result || 'Task completed',
          timestamp: new Date(),
          agentId: data.agentId,
          agentName: data.agentName,
          metadata: data.metadata,
        };
        console.log('[ChatInterface] Adding assistant message:', assistantMessage);
        setMessages(prev => [...prev, assistantMessage]);
        setIsLoading(false);
      }
    };

    const handleToolCall = (data: ToolCall) => {
      setToolCalls(prev => [...prev, data]);
      setAgentActivities(prev => [...prev, {
        id: `tool-${data.id}`,
        agentId: 'unknown',
        agentName: 'Agent',
        type: 'tool_call',
        description: `Calling tool: ${data.toolName}`,
        details: data,
        timestamp: data.timestamp,
      }]);
    };

    const handleStreamToken = (data: { token: string }) => {
      // Handle streaming tokens for real-time response
      setMessages(prev => {
        const lastMessage = prev[prev.length - 1];
        if (lastMessage && lastMessage.role === 'assistant') {
          return [
            ...prev.slice(0, -1),
            { ...lastMessage, content: lastMessage.content + data.token }
          ];
        } else {
          return [...prev, {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: data.token,
            timestamp: new Date(),
          }];
        }
      });
    };

    const handleError = (error: string) => {
      setError(error);
      setIsLoading(false);
    };

    // Subscribe to events
    const unsubscribeThinking = onAgentThinking(handleAgentThinking);
    const unsubscribeResponse = onAgentResponse(handleAgentResponse);
    const unsubscribeToolCall = onToolCall(handleToolCall);
    const unsubscribeStream = onStreamToken(handleStreamToken);
    const unsubscribeError = onError(handleError);

    return () => {
      unsubscribeThinking();
      unsubscribeResponse();
      unsubscribeToolCall();
      unsubscribeStream();
      unsubscribeError();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only set up event listeners once

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    // Clear previous activities for new conversation turn
    setAgentActivities([]);
    setThoughtProcesses([]);
    setToolCalls([]);

    try {
      await sendMessage(input);
    } catch (error) {
      setError('Failed to send message. Please try again.');
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Left Panel - Chat Window */}
      <div className="flex-1 flex flex-col border-r">
        {/* Header */}
        <div className="p-4 border-b bg-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-semibold">Claude Multi-Agent Chat</h1>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={connected ? 'default' : 'secondary'}>
                {connected ? 'Connected' : 'Disconnected'}
              </Badge>
              {activeAgents.length > 0 && (
                <Badge variant="outline">
                  {activeAgents.length} Active Agents
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-4">
          <div ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <Bot className="h-12 w-12 mb-4" />
                <p className="text-lg">开始对话，测试 Claude 的多 Agent 协作能力</p>
                <p className="text-sm mt-2">支持所有 Claude 工具功能</p>
              </div>
            ) : (
              <MessageList messages={messages} />
            )}
            
            {isLoading && (
              <div className="flex items-center gap-2 text-muted-foreground mt-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Agents are working...</span>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Error Display */}
        {error && (
          <div className="px-4 pb-2">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 border-t bg-card">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="输入消息以测试多 Agent 协作..."
              className="min-h-[80px] resize-none"
              disabled={isLoading || !connected}
            />
            <Button
              onClick={handleSendMessage}
              disabled={isLoading || !input.trim() || !connected}
              className="px-4"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Right Panel - Agent Activity */}
      <div className="w-1/2 flex flex-col bg-card">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Agent Activity & Analysis</h2>
        </div>

        <Tabs defaultValue="activities" className="flex-1 flex flex-col">
          <TabsList className="mx-4 mt-4">
            <TabsTrigger value="activities">Activities</TabsTrigger>
            <TabsTrigger value="thinking">Thinking</TabsTrigger>
            <TabsTrigger value="tools">Tool Calls</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
          </TabsList>

          <ScrollArea className="flex-1">
            <TabsContent value="activities" className="p-4">
              <AgentActivityPanel activities={agentActivities} />
            </TabsContent>

            <TabsContent value="thinking" className="p-4">
              <ThoughtProcessDisplay processes={thoughtProcesses} />
            </TabsContent>

            <TabsContent value="tools" className="p-4">
              <ToolCallDisplay toolCalls={toolCalls} />
            </TabsContent>

            <TabsContent value="metrics" className="p-4">
              <MetricsDisplay 
                agentActivities={agentActivities}
                toolCalls={toolCalls}
                messages={messages}
              />
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </div>
    </div>
  );
}
