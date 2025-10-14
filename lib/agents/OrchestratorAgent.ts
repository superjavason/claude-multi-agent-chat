import { BaseAgent } from './BaseAgent';
import { v4 as uuidv4 } from 'uuid';
import {
  Task,
  AgentResponse,
  AgentConfig,
  ClaudeMessage,
  ToolCall,
} from '@/lib/types';

export class OrchestratorAgent extends BaseAgent {
  private agentRegistry: Map<string, BaseAgent> = new Map();
  private taskQueue: Task[] = [];
  private activeTaskMap: Map<string, { agent: BaseAgent; task: Task }> = new Map();

  constructor() {
    const config: AgentConfig = {
      id: uuidv4(),
      name: 'OrchestratorAgent',
      role: 'Task Orchestrator',
      systemPrompt: `You are the Orchestrator Agent responsible for:
1. Analyzing user requests and breaking them down into subtasks
2. Identifying which specialized agents should handle each subtask
3. Coordinating the execution of tasks across multiple agents
4. Combining results from different agents into cohesive responses
5. Managing task dependencies and execution order
6. Ensuring optimal resource utilization

When analyzing tasks, consider:
- Task complexity and required expertise
- Available agent capabilities
- Task dependencies and ordering
- Parallelization opportunities
- Resource constraints

Available specialized agents and their capabilities will be provided in the context.`,
      description: 'Orchestrates and coordinates tasks across multiple specialized agents',
      capabilities: [
        'task_decomposition',
        'agent_selection',
        'task_scheduling',
        'result_aggregation',
        'dependency_management',
      ],
      maxConcurrentTasks: 10,
      timeout: 120000, // 2 minutes
    };

    super(config);
  }

  protected initializeTools(): void {
    // Orchestrator doesn't use tools directly but delegates to other agents
  }

  /**
   * Register an agent for orchestration
   */
  public registerAgent(agent: BaseAgent): void {
    this.agentRegistry.set(agent.id, agent);
    console.log(`Registered agent: ${agent.name} (${agent.id})`);
  }

  /**
   * Get all registered agents
   */
  public getRegisteredAgents(): BaseAgent[] {
    return Array.from(this.agentRegistry.values());
  }

  /**
   * Main execution method - orchestrates task across agents
   */
  public async execute(task: Task): Promise<AgentResponse> {
    const startTime = Date.now();
    this.currentTask = task;
    this.taskHistory.push(task);

    try {
      // Step 1: Analyze the task and generate thought process
      const thoughtProcess = await this.think(task.description);

      // Step 2: Decompose task into subtasks
      const subtasks = await this.decomposeTask(task);

      // Step 3: Assign agents to subtasks
      const assignments = await this.assignAgentsToTasks(subtasks);

      // Step 4: Execute tasks (parallel where possible)
      const results = await this.executeTasks(assignments);

      // Step 5: Aggregate results
      const aggregatedResult = await this.aggregateResults(results, task);

      const response: AgentResponse = {
        agentId: this.id,
        agentName: this.name,
        taskId: task.id,
        success: true,
        result: aggregatedResult,
        thoughtProcess,
        toolCalls: [], // Orchestrator doesn't call tools directly
        subTasks: subtasks,
        duration: Date.now() - startTime,
      };

      return response;
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      return {
        agentId: this.id,
        agentName: this.name,
        taskId: task.id,
        success: false,
        error: errorMessage,
        thoughtProcess: await this.think(`Error occurred: ${errorMessage}`),
        toolCalls: [],
        duration: Date.now() - startTime,
      };
    }
  }

  /**
   * Decompose a task into subtasks
   */
  private async decomposeTask(task: Task): Promise<Task[]> {
    const messages: ClaudeMessage[] = [
      {
        role: 'user',
        content: `Analyze this task and break it down into subtasks:

Task: ${task.description}
Context: ${JSON.stringify(task.context || {})}

Available agents:
${this.getAgentDescriptions()}

Please decompose this into specific subtasks that can be handled by the available agents.
Format each subtask as:
- Type: [agent type]
- Description: [clear description]
- Dependencies: [list any dependencies on other subtasks]`,
      },
    ];

    const response = await this.callClaudeWithTools(messages);
    const content = this.extractTextContent(response.content);
    
    // Parse the response to extract subtasks
    const subtasks = this.parseSubtasks(content, task.id);
    
    return subtasks;
  }

  /**
   * Parse subtasks from Claude's response
   */
  private parseSubtasks(content: string, parentTaskId: string): Task[] {
    const subtasks: Task[] = [];
    const taskBlocks = content.split(/(?=- Type:)/);
    
    for (const block of taskBlocks) {
      if (!block.trim()) continue;
      
      const typeMatch = block.match(/Type:\s*(\w+)/i);
      const descMatch = block.match(/Description:\s*([^\n]+)/i);
      
      if (typeMatch && descMatch) {
        const subtask: Task = {
          id: uuidv4(),
          type: this.mapToTaskType(typeMatch[1]),
          description: descMatch[1].trim(),
          input: {},
          parentTaskId,
          status: 'pending',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        
        subtasks.push(subtask);
      }
    }
    
    return subtasks;
  }

  /**
   * Map agent type string to TaskType
   */
  private mapToTaskType(type: string): Task['type'] {
    const typeMap: Record<string, Task['type']> = {
      'code': 'code',
      'research': 'research',
      'analysis': 'analysis',
      'file': 'file',
      'system': 'system',
      'orchestrate': 'orchestrate',
    };
    
    return typeMap[type.toLowerCase()] || 'orchestrate';
  }

  /**
   * Assign appropriate agents to handle subtasks
   */
  private async assignAgentsToTasks(
    subtasks: Task[]
  ): Promise<Map<Task, BaseAgent>> {
    const assignments = new Map<Task, BaseAgent>();
    
    for (const subtask of subtasks) {
      const agent = this.selectBestAgent(subtask);
      if (agent) {
        assignments.set(subtask, agent);
      } else {
        console.warn(`No suitable agent found for task type: ${subtask.type}`);
        // Fallback to self-handling if no suitable agent
        assignments.set(subtask, this);
      }
    }
    
    return assignments;
  }

  /**
   * Select the best agent for a given task
   */
  private selectBestAgent(task: Task): BaseAgent | undefined {
    const agents = Array.from(this.agentRegistry.values());
    
    // Simple selection based on task type and agent capabilities
    for (const agent of agents) {
      const config = agent.getConfig();
      
      // Check if agent's role matches task type
      if (this.agentMatchesTask(config, task)) {
        return agent;
      }
    }
    
    return undefined;
  }

  /**
   * Check if an agent matches a task
   */
  private agentMatchesTask(config: AgentConfig, task: Task): boolean {
    // Enhanced matching logic based on agent capabilities and task requirements
    const roleTaskMap: Record<string, Task['type'][]> = {
      'Code Specialist': ['code'],
      'Research Specialist': ['research'],
      'Analysis Specialist': ['analysis'],
      'File Operations Specialist': ['file'],
      'System Operations Specialist': ['system'],
    };
    
    const matchingTypes = roleTaskMap[config.role] || [];
    
    // Also check based on task description keywords
    const taskKeywords = task.description.toLowerCase();
    const capabilityKeywords: Record<string, string[]> = {
      'Code Specialist': ['code', 'program', 'function', 'debug', 'algorithm', 'script'],
      'Research Specialist': ['research', 'search', 'find', 'investigate', 'discover', 'trends'],
      'Analysis Specialist': ['analyze', 'analysis', 'data', 'statistics', 'visualize', 'insights'],
      'File Operations Specialist': ['file', 'directory', 'folder', 'read', 'write', 'save'],
      'System Operations Specialist': ['system', 'process', 'command', 'deploy', 'monitor', 'performance'],
    };
    
    const keywords = capabilityKeywords[config.role] || [];
    const hasKeywordMatch = keywords.some(keyword => taskKeywords.includes(keyword));
    
    return matchingTypes.includes(task.type) || hasKeywordMatch;
  }

  /**
   * Execute tasks with assigned agents
   */
  private async executeTasks(
    assignments: Map<Task, BaseAgent>
  ): Promise<AgentResponse[]> {
    const results: AgentResponse[] = [];
    
    // Identify tasks that can be run in parallel (no dependencies)
    const independentTasks: Array<[Task, BaseAgent]> = [];
    const dependentTasks: Array<[Task, BaseAgent]> = [];
    
    assignments.forEach((agent, task) => {
      // For now, treat all tasks as independent
      // In a real implementation, would check task.dependencies
      independentTasks.push([task, agent]);
    });
    
    // Execute independent tasks in parallel
    if (independentTasks.length > 0) {
      const parallelPromises = independentTasks.map(async ([task, agent]) => {
        this.activeTaskMap.set(task.id, { agent, task });
        
        try {
          const result = await agent.execute(task);
          return result;
        } finally {
          this.activeTaskMap.delete(task.id);
        }
      });
      
      const parallelResults = await Promise.allSettled(parallelPromises);
      
      for (const result of parallelResults) {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          console.error('Task execution failed:', result.reason);
        }
      }
    }
    
    // Execute dependent tasks sequentially
    for (const [task, agent] of dependentTasks) {
      this.activeTaskMap.set(task.id, { agent, task });
      
      try {
        const result = await agent.execute(task);
        results.push(result);
      } catch (error) {
        console.error(`Task ${task.id} failed:`, error);
      } finally {
        this.activeTaskMap.delete(task.id);
      }
    }
    
    return results;
  }

  /**
   * Aggregate results from multiple agents
   */
  private async aggregateResults(
    results: AgentResponse[],
    originalTask: Task
  ): Promise<any> {
    // Create a summary of all results
    const messages: ClaudeMessage[] = [
      {
        role: 'user',
        content: `Aggregate and synthesize these results into a cohesive response:

Original Task: ${originalTask.description}

Agent Results:
${results.map(r => `
Agent: ${r.agentName}
Success: ${r.success}
Result: ${JSON.stringify(r.result, null, 2)}
${r.error ? `Error: ${r.error}` : ''}
`).join('\n---\n')}

Please provide a comprehensive, well-structured response that addresses the original task.`,
      },
    ];

    const response = await this.callClaudeWithTools(messages);
    const content = this.extractTextContent(response.content);
    
    return {
      summary: content,
      agentResults: results.map(r => ({
        agentName: r.agentName,
        success: r.success,
        result: r.result,
        error: r.error,
      })),
      totalDuration: results.reduce((sum, r) => sum + r.duration, 0),
    };
  }

  /**
   * Get descriptions of all registered agents
   */
  private getAgentDescriptions(): string {
    return Array.from(this.agentRegistry.values())
      .map(agent => {
        const config = agent.getConfig();
        return `- ${config.name} (${config.role}): ${config.description}
  Capabilities: ${config.capabilities.join(', ')}`;
      })
      .join('\n');
  }

  /**
   * Get current system status
   */
  public getSystemStatus() {
    return {
      registeredAgents: this.agentRegistry.size,
      activeTasksCount: this.activeTaskMap.size,
      queuedTasksCount: this.taskQueue.length,
      activeTasks: Array.from(this.activeTaskMap.values()).map(({ agent, task }) => ({
        taskId: task.id,
        taskDescription: task.description,
        agentName: agent.name,
        status: task.status,
      })),
    };
  }
}
