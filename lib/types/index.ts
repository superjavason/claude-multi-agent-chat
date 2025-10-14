// Core type definitions for the Multi-Agent Chat System

import { Anthropic } from '@anthropic-ai/sdk';

// ============== Agent Types ==============

export interface Task {
  id: string;
  type: 'orchestrate' | 'code' | 'research' | 'analysis' | 'file' | 'system';
  description: string;
  input: any;
  context?: Record<string, any>;
  parentTaskId?: string;
  priority?: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export interface ThoughtProcess {
  agentId: string;
  agentName: string;
  timestamp: Date;
  thoughts: string[];
  reasoning: string;
  decision: string;
  confidence: number;
}

export interface AgentResponse {
  agentId: string;
  agentName: string;
  taskId: string;
  success: boolean;
  result?: any;
  error?: string;
  thoughtProcess: ThoughtProcess;
  toolCalls: ToolCall[];
  subTasks?: Task[];
  duration: number;
}

export interface AgentConfig {
  id: string;
  name: string;
  role: string;
  systemPrompt: string;
  description: string;
  maxConcurrentTasks?: number;
  timeout?: number;
  capabilities: string[];
}

// ============== Tool Types ==============

export interface ToolParameters {
  type: 'object';
  properties: Record<string, any>;
  required?: string[];
}

export interface Tool {
  name: string;
  description: string;
  parameters: ToolParameters;
  execute: (params: any) => Promise<ToolResult>;
  validate?: (params: any) => boolean;
}

export interface ToolCall {
  id: string;
  toolName: string;
  parameters: any;
  timestamp: Date;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  result?: ToolResult;
  error?: string;
  duration?: number;
}

export interface ToolResult {
  success: boolean;
  data?: any;
  error?: string;
  metadata?: Record<string, any>;
}

// ============== WebSocket Event Types ==============

export enum EventType {
  // Connection events
  CONNECTED = 'connected',
  DISCONNECT = 'disconnect',
  ERROR = 'error',
  
  // Agent events
  AGENT_THINKING = 'agent_thinking',
  AGENT_DECISION = 'agent_decision',
  AGENT_RESPONSE = 'agent_response',
  AGENT_ERROR = 'agent_error',
  
  // Tool events
  TOOL_CALLING = 'tool_calling',
  TOOL_EXECUTING = 'tool_executing',
  TOOL_RESULT = 'tool_result',
  TOOL_ERROR = 'tool_error',
  
  // Chat events
  USER_MESSAGE = 'user_message',
  ASSISTANT_MESSAGE = 'assistant_message',
  STREAM_TOKEN = 'stream_token',
  STREAM_END = 'stream_end',
  
  // System events
  TASK_CREATED = 'task_created',
  TASK_UPDATED = 'task_updated',
  TASK_COMPLETED = 'task_completed',
  SYSTEM_STATUS = 'system_status',
}

export interface WebSocketMessage<T = any> {
  type: EventType;
  payload: T;
  timestamp: Date;
  sessionId: string;
}

// ============== Chat Types ==============

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  agentId?: string;
  agentName?: string;
  metadata?: Record<string, any>;
}

export interface ChatSession {
  id: string;
  messages: Message[];
  agents: AgentConfig[];
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, any>;
}

export interface StreamEvent {
  token?: string;
  thoughtProcess?: ThoughtProcess;
  toolCall?: ToolCall;
  agentActivity?: AgentActivity;
  error?: string;
}

// ============== Agent Activity Types ==============

export interface AgentActivity {
  id: string;
  agentId: string;
  agentName: string;
  type: 'thinking' | 'tool_call' | 'response' | 'task_delegation' | 'error';
  description: string;
  details?: any;
  timestamp: Date;
  duration?: number;
}

// ============== Claude API Types ==============

export interface ClaudeToolDefinition {
  name: string;
  description?: string;
  input_schema: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
}

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string | Array<{
    type: 'text' | 'image' | 'tool_use' | 'tool_result';
    [key: string]: any;
  }>;
}

export interface ClaudeRequestOptions {
  model: string;
  messages: ClaudeMessage[];
  max_tokens?: number;
  temperature?: number;
  tools?: ClaudeToolDefinition[];
  tool_choice?: { type: 'auto' | 'any' | 'tool'; name?: string };
  system?: string;
  metadata?: Record<string, any>;
  stop_sequences?: string[];
  stream?: boolean;
}

// ============== System Metrics Types ==============

export interface SystemMetrics {
  totalAgents: number;
  activeAgents: number;
  totalTasks: number;
  completedTasks: number;
  failedTasks: number;
  averageTaskDuration: number;
  totalToolCalls: number;
  successfulToolCalls: number;
  uptime: number;
  memoryUsage: number;
  cpuUsage: number;
}

export interface AgentMetrics {
  agentId: string;
  agentName: string;
  tasksHandled: number;
  tasksCompleted: number;
  tasksFailed: number;
  averageResponseTime: number;
  toolCallsExecuted: number;
  successRate: number;
}

// ============== Error Types ==============

export class AgentError extends Error {
  constructor(
    message: string,
    public agentId: string,
    public agentName: string,
    public taskId?: string,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'AgentError';
  }
}

export class ToolError extends Error {
  constructor(
    message: string,
    public toolName: string,
    public parameters?: any,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'ToolError';
  }
}

// ============== Configuration Types ==============

export interface AppConfig {
  anthropicApiKey: string;
  websocketUrl: string;
  maxConcurrentAgents: number;
  defaultTimeout: number;
  enableLogging: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}
