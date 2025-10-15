import { Anthropic } from '@anthropic-ai/sdk';
import { v4 as uuidv4 } from 'uuid';
import {
  Task,
  ThoughtProcess,
  AgentResponse,
  AgentConfig,
  Tool,
  ToolCall,
  ClaudeRequestOptions,
  ClaudeMessage,
  AgentError,
  ToolError,
  ClaudeToolDefinition,
} from '@/lib/types';

export abstract class BaseAgent {
  public readonly id: string;
  public readonly name: string;
  public readonly role: string;
  public readonly systemPrompt: string;
  public readonly description: string;
  public readonly capabilities: string[];
  
  protected claudeClient: Anthropic;
  protected tools: Map<string, Tool> = new Map();
  protected currentTask: Task | null = null;
  protected taskHistory: Task[] = [];
  protected thoughtProcessHistory: ThoughtProcess[] = [];
  protected maxConcurrentTasks: number;
  protected timeout: number;
  protected model: string = 'claude-sonnet-4-5-20250929';

  constructor(config: AgentConfig) {
    this.id = config.id;
    this.name = config.name;
    this.role = config.role;
    this.systemPrompt = config.systemPrompt;
    this.description = config.description;
    this.capabilities = config.capabilities;
    this.maxConcurrentTasks = config.maxConcurrentTasks || 1;
    this.timeout = config.timeout || 60000; // 60 seconds default

    // Initialize Claude client
    this.claudeClient = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || '',
    });

    // Initialize agent-specific tools
    this.initializeTools();
  }

  /**
   * Initialize tools specific to this agent
   * Override in subclasses to add specific tools
   */
  protected abstract initializeTools(): void;

  /**
   * Main execution method - must be implemented by subclasses
   */
  public abstract execute(task: Task): Promise<AgentResponse>;

  /**
   * Think about a given input and generate thought process
   */
  public async think(input: string): Promise<ThoughtProcess> {
    const startTime = Date.now();
    
    try {
      const messages: ClaudeMessage[] = [
        {
          role: 'user',
          content: `Analyze the following input and provide your thought process:
          
Input: ${input}

Please provide:
1. Initial thoughts and observations
2. Reasoning about the approach
3. Final decision on how to proceed
4. Confidence level (0-1)`,
        },
      ];

      const response = await this.claudeClient.messages.create({
        model: this.model,
        max_tokens: 1000,
        system: `${this.systemPrompt}\n\nYou are thinking step by step about how to handle the given input.`,
        messages,
        temperature: 0.3,
      });

      const content = this.extractTextContent(response.content);
      
      // Parse the response to extract structured thought process
      const thoughts = this.parseThoughts(content);
      const reasoning = this.parseReasoning(content);
      const decision = this.parseDecision(content);
      const confidence = this.parseConfidence(content);

      const thoughtProcess: ThoughtProcess = {
        agentId: this.id,
        agentName: this.name,
        timestamp: new Date(),
        thoughts,
        reasoning,
        decision,
        confidence,
      };

      this.thoughtProcessHistory.push(thoughtProcess);
      return thoughtProcess;
      
    } catch (error) {
      throw new AgentError(
        `Failed to generate thought process`,
        this.id,
        this.name,
        undefined,
        error as Error
      );
    }
  }

  /**
   * Register a tool for this agent
   */
  public registerTool(tool: Tool): void {
    this.tools.set(tool.name, tool);
  }

  /**
   * Execute a tool with given parameters
   */
  protected async executeTool(toolName: string, parameters: any): Promise<ToolCall> {
    const tool = this.tools.get(toolName);
    
    if (!tool) {
      throw new ToolError(`Tool ${toolName} not found`, toolName, parameters);
    }

    const toolCall: ToolCall = {
      id: uuidv4(),
      toolName,
      parameters,
      timestamp: new Date(),
      status: 'executing',
    };

    const startTime = Date.now();

    try {
      // Validate parameters if validator exists
      if (tool.validate && !tool.validate(parameters)) {
        throw new ToolError(`Invalid parameters for tool ${toolName}`, toolName, parameters);
      }

      // Execute the tool
      toolCall.status = 'executing';
      const result = await tool.execute(parameters);
      
      toolCall.status = 'completed';
      toolCall.result = result;
      toolCall.duration = Date.now() - startTime;
      
      return toolCall;
      
    } catch (error) {
      toolCall.status = 'failed';
      toolCall.error = error instanceof Error ? error.message : String(error);
      toolCall.duration = Date.now() - startTime;
      
      throw new ToolError(
        `Tool execution failed: ${toolCall.error}`,
        toolName,
        parameters,
        error as Error
      );
    }
  }

  /**
   * Call Claude API with tool use capability
   */
  protected async callClaudeWithTools(
    messages: ClaudeMessage[],
    availableTools?: string[]
  ): Promise<any> {
    try {
      const tools = availableTools 
        ? Array.from(this.tools.entries())
            .filter(([name]) => availableTools.includes(name))
            .map(([_, tool]) => this.convertToClaudeTool(tool))
        : Array.from(this.tools.values()).map(tool => this.convertToClaudeTool(tool));

      const options: ClaudeRequestOptions = {
        model: this.model,
        messages,
        max_tokens: 4096,
        temperature: 0.3,
        system: this.systemPrompt,
      };

      if (tools.length > 0) {
        options.tools = tools;
        options.tool_choice = { type: 'auto' };
      }

      const response = await this.claudeClient.messages.create(options as any);
      return response;
      
    } catch (error) {
      throw new AgentError(
        `Claude API call failed`,
        this.id,
        this.name,
        this.currentTask?.id,
        error as Error
      );
    }
  }

  /**
   * Convert internal Tool to Claude tool definition
   */
  private convertToClaudeTool(tool: Tool): ClaudeToolDefinition {
    return {
      name: tool.name,
      description: tool.description,
      input_schema: tool.parameters,
    };
  }

  /**
   * Parse and execute tool calls from Claude response
   */
  protected async handleToolCalls(response: any): Promise<ToolCall[]> {
    const toolCalls: ToolCall[] = [];
    
    if (!response.content || !Array.isArray(response.content)) {
      return toolCalls;
    }

    for (const block of response.content) {
      if (block.type === 'tool_use') {
        const toolCall = await this.executeTool(block.name, block.input);
        toolCalls.push(toolCall);
      }
    }

    return toolCalls;
  }

  /**
   * Extract text content from Claude response
   */
  protected extractTextContent(content: any): string {
    if (typeof content === 'string') {
      return content;
    }
    
    if (Array.isArray(content)) {
      return content
        .filter(block => block.type === 'text')
        .map(block => block.text)
        .join('\n');
    }
    
    return '';
  }

  // Parsing helper methods
  private parseThoughts(content: string): string[] {
    const thoughtsMatch = content.match(/thoughts?:?\s*([\s\S]*?)(?=reasoning|decision|confidence|$)/i);
    if (thoughtsMatch) {
      return thoughtsMatch[1]
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0 && line.startsWith('-'))
        .map(line => line.replace(/^-\s*/, ''));
    }
    return [content.substring(0, 200)];
  }

  private parseReasoning(content: string): string {
    const reasoningMatch = content.match(/reasoning:?\s*([\s\S]*?)(?=decision|confidence|$)/i);
    return reasoningMatch ? reasoningMatch[1].trim() : '';
  }

  private parseDecision(content: string): string {
    const decisionMatch = content.match(/decision:?\s*([\s\S]*?)(?=confidence|$)/i);
    return decisionMatch ? decisionMatch[1].trim() : '';
  }

  private parseConfidence(content: string): number {
    const confidenceMatch = content.match(/confidence:?\s*([\d.]+)/i);
    return confidenceMatch ? parseFloat(confidenceMatch[1]) : 0.5;
  }

  /**
   * Get agent configuration
   */
  public getConfig(): AgentConfig {
    return {
      id: this.id,
      name: this.name,
      role: this.role,
      systemPrompt: this.systemPrompt,
      description: this.description,
      capabilities: this.capabilities,
      maxConcurrentTasks: this.maxConcurrentTasks,
      timeout: this.timeout,
    };
  }

  /**
   * Get agent metrics
   */
  public getMetrics() {
    const completedTasks = this.taskHistory.filter(t => t.status === 'completed').length;
    const failedTasks = this.taskHistory.filter(t => t.status === 'failed').length;
    
    return {
      agentId: this.id,
      agentName: this.name,
      tasksHandled: this.taskHistory.length,
      tasksCompleted: completedTasks,
      tasksFailed: failedTasks,
      successRate: this.taskHistory.length > 0 ? completedTasks / this.taskHistory.length : 0,
      averageThinkingTime: this.calculateAverageThinkingTime(),
    };
  }

  private calculateAverageThinkingTime(): number {
    // Implementation would calculate average time from thought process history
    return 0;
  }
}
