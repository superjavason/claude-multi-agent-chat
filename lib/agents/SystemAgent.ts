import { BaseAgent } from './BaseAgent';
import { v4 as uuidv4 } from 'uuid';
import {
  Task,
  AgentResponse,
  AgentConfig,
  ClaudeMessage,
  ToolResult,
} from '@/lib/types';
import { bashTool } from '@/lib/tools';

export class SystemAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      id: uuidv4(),
      name: 'SystemAgent',
      role: 'System Operations Specialist',
      systemPrompt: `You are a System Operations Specialist Agent responsible for:
1. Executing system commands and scripts
2. Managing system processes and services
3. Monitoring system resources and performance
4. Configuring system settings and environment
5. Automating system tasks and workflows
6. Handling system integration and APIs

When working with system operations:
- Execute commands safely and securely
- Monitor resource usage and performance
- Handle errors gracefully
- Provide clear logs and feedback
- Consider system compatibility
- Follow security best practices`,
      description: 'Specializes in system operations, automation, and integration',
      capabilities: [
        'command_execution',
        'process_management',
        'system_monitoring',
        'automation',
        'api_integration',
        'environment_management',
      ],
      maxConcurrentTasks: 3,
      timeout: 120000, // 2 minutes
    };

    super(config);
  }

  protected initializeTools(): void {
    // Register bash tool from shared tools
    this.registerTool(bashTool);

    // Register process management tool
    this.registerTool({
      name: 'process_management',
      description: 'Manage system processes',
      parameters: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['list', 'start', 'stop', 'restart', 'status'],
            description: 'Process action',
          },
          processName: {
            type: 'string',
            description: 'Name of the process or service',
          },
          options: {
            type: 'object',
            description: 'Additional options',
          },
        },
        required: ['action'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Process action:', params.action, params.processName);
          
          // Simulate process management
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Mock results based on action
          let result: any;
          switch (params.action) {
            case 'list':
              result = {
                processes: [
                  { pid: 1234, name: 'node', cpu: '2.5%', memory: '150MB' },
                  { pid: 5678, name: 'chrome', cpu: '5.2%', memory: '450MB' },
                  { pid: 9012, name: 'vscode', cpu: '1.8%', memory: '320MB' },
                ],
              };
              break;
            case 'start':
              result = { message: `Started process: ${params.processName}`, pid: 12345 };
              break;
            case 'stop':
              result = { message: `Stopped process: ${params.processName}` };
              break;
            case 'restart':
              result = { message: `Restarted process: ${params.processName}`, pid: 12346 };
              break;
            case 'status':
              result = {
                process: params.processName,
                status: 'running',
                pid: 12345,
                uptime: '2h 35m',
                cpu: '1.2%',
                memory: '85MB',
              };
              break;
            default:
              throw new Error(`Unknown action: ${params.action}`);
          }
          
          return {
            success: true,
            data: result,
            metadata: {
              action: params.action,
              timestamp: new Date().toISOString(),
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Process management failed',
          };
        }
      },
    });

    // Register system monitoring tool
    this.registerTool({
      name: 'system_monitor',
      description: 'Monitor system resources and performance',
      parameters: {
        type: 'object',
        properties: {
          metric: {
            type: 'string',
            enum: ['cpu', 'memory', 'disk', 'network', 'all'],
            description: 'Metric to monitor',
          },
          duration: {
            type: 'number',
            description: 'Monitoring duration in seconds',
            default: 5,
          },
        },
        required: ['metric'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Monitoring:', params.metric);
          
          // Simulate monitoring
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Mock monitoring data
          const data: any = {
            timestamp: new Date().toISOString(),
          };
          
          if (params.metric === 'cpu' || params.metric === 'all') {
            data.cpu = {
              usage: 23.5,
              cores: 8,
              temperature: 52,
              processes: 145,
            };
          }
          
          if (params.metric === 'memory' || params.metric === 'all') {
            data.memory = {
              total: 16384,
              used: 8192,
              free: 8192,
              percentage: 50,
            };
          }
          
          if (params.metric === 'disk' || params.metric === 'all') {
            data.disk = {
              total: 512000,
              used: 256000,
              free: 256000,
              percentage: 50,
            };
          }
          
          if (params.metric === 'network' || params.metric === 'all') {
            data.network = {
              download: 125.5,
              upload: 45.2,
              latency: 15,
              connections: 42,
            };
          }
          
          return {
            success: true,
            data,
            metadata: {
              metric: params.metric,
              duration: params.duration,
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'System monitoring failed',
          };
        }
      },
    });

    // Register environment management tool
    this.registerTool({
      name: 'env_management',
      description: 'Manage environment variables and configuration',
      parameters: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['get', 'set', 'unset', 'list'],
            description: 'Environment action',
          },
          variable: {
            type: 'string',
            description: 'Environment variable name',
          },
          value: {
            type: 'string',
            description: 'Variable value (for set action)',
          },
        },
        required: ['action'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Environment action:', params.action);
          
          // Simulated environment storage
          const env = (global as any).simulatedEnv || new Map();
          (global as any).simulatedEnv = env;
          
          let result: any;
          switch (params.action) {
            case 'get':
              result = {
                variable: params.variable,
                value: env.get(params.variable) || null,
              };
              break;
            case 'set':
              env.set(params.variable, params.value);
              result = {
                message: `Set ${params.variable}=${params.value}`,
              };
              break;
            case 'unset':
              env.delete(params.variable);
              result = {
                message: `Unset ${params.variable}`,
              };
              break;
            case 'list':
              result = {
                variables: Object.fromEntries(env),
              };
              break;
            default:
              throw new Error(`Unknown action: ${params.action}`);
          }
          
          return {
            success: true,
            data: result,
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Environment management failed',
          };
        }
      },
    });

    // Register automation tool
    this.registerTool({
      name: 'automation',
      description: 'Create and run automation scripts',
      parameters: {
        type: 'object',
        properties: {
          script: {
            type: 'string',
            description: 'Script content or commands',
          },
          language: {
            type: 'string',
            enum: ['bash', 'python', 'javascript'],
            default: 'bash',
          },
          schedule: {
            type: 'string',
            description: 'Optional cron schedule',
          },
        },
        required: ['script'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Running automation script:', params.language);
          
          // Simulate script execution
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          // Mock execution result
          const result = {
            script: params.script.substring(0, 100) + '...',
            language: params.language,
            output: 'Script executed successfully\nOutput line 1\nOutput line 2',
            exitCode: 0,
            executionTime: 1500,
          };
          
          if (params.schedule) {
            result['scheduled'] = true;
            result['nextRun'] = new Date(Date.now() + 86400000).toISOString();
          }
          
          return {
            success: true,
            data: result,
            metadata: {
              timestamp: new Date().toISOString(),
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Automation script failed',
          };
        }
      },
    });
  }

  public async execute(task: Task): Promise<AgentResponse> {
    const startTime = Date.now();
    this.currentTask = task;
    this.taskHistory.push(task);

    try {
      // Generate thought process
      const thoughtProcess = await this.think(task.description);

      // Prepare messages for Claude
      const messages: ClaudeMessage[] = [
        {
          role: 'user',
          content: `System Operation Task: ${task.description}
          
Context: ${JSON.stringify(task.context || {})}

Please complete this system operation task. Use the available tools:
- bash: Execute shell commands
- process_management: Manage system processes
- system_monitor: Monitor system resources
- env_management: Manage environment variables
- automation: Create and run automation scripts

Provide detailed feedback on all operations.`,
        },
      ];

      // Call Claude with tools
      const response = await this.callClaudeWithTools(messages);
      
      // Handle tool calls if any
      const toolCalls = await this.handleToolCalls(response);
      
      // Extract the final response
      const result = this.extractTextContent(response.content);

      // Generate system report
      const report = await this.generateSystemReport(task, result, toolCalls);

      const agentResponse: AgentResponse = {
        agentId: this.id,
        agentName: this.name,
        taskId: task.id,
        success: true,
        result: {
          operations: result,
          report: report,
          systemMetrics: this.extractSystemMetrics(toolCalls),
          automationResults: this.extractAutomationResults(toolCalls),
          toolResults: toolCalls.map(tc => ({
            tool: tc.toolName,
            result: tc.result,
          })),
        },
        thoughtProcess,
        toolCalls,
        duration: Date.now() - startTime,
      };

      return agentResponse;
      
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

  private async generateSystemReport(
    task: Task,
    operations: string,
    toolCalls: any[]
  ): Promise<string> {
    const summary = {
      task: task.description,
      operations: operations.substring(0, 200),
      toolsUsed: toolCalls.map(tc => tc.toolName),
      success: toolCalls.filter(tc => tc.result?.success).length,
      failed: toolCalls.filter(tc => !tc.result?.success).length,
    };

    return `System Operation Report
=======================
Task: ${summary.task}

Operations Performed:
${summary.operations}

Tools Used: ${summary.toolsUsed.join(', ')}
Successful Operations: ${summary.success}
Failed Operations: ${summary.failed}

Timestamp: ${new Date().toISOString()}`;
  }

  private extractSystemMetrics(toolCalls: any[]): any[] {
    return toolCalls
      .filter(call => call.toolName === 'system_monitor' && call.result?.data)
      .map(call => call.result.data);
  }

  private extractAutomationResults(toolCalls: any[]): any[] {
    return toolCalls
      .filter(call => call.toolName === 'automation' && call.result?.data)
      .map(call => call.result.data);
  }

  /**
   * Specialized method for system health check
   */
  public async healthCheck(): Promise<any> {
    const healthTask: Task = {
      id: uuidv4(),
      type: 'system',
      description: 'Perform comprehensive system health check',
      input: {},
      status: 'in_progress',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const response = await this.execute(healthTask);
    return response.result;
  }

  /**
   * Specialized method for automated deployment
   */
  public async deploy(config: any): Promise<any> {
    const deployTask: Task = {
      id: uuidv4(),
      type: 'system',
      description: `Deploy application with config: ${JSON.stringify(config)}`,
      input: { config },
      status: 'in_progress',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const response = await this.execute(deployTask);
    return response.result;
  }
}

