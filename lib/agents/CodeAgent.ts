import { BaseAgent } from './BaseAgent';
import { v4 as uuidv4 } from 'uuid';
import {
  Task,
  AgentResponse,
  AgentConfig,
  ClaudeMessage,
  Tool,
  ToolResult,
} from '@/lib/types';

export class CodeAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      id: uuidv4(),
      name: 'CodeAgent',
      role: 'Code Specialist',
      systemPrompt: `You are a Code Specialist Agent responsible for:
1. Writing, reviewing, and optimizing code in various programming languages
2. Debugging and fixing code issues
3. Implementing algorithms and data structures
4. Creating code examples and demonstrations
5. Analyzing code performance and suggesting improvements
6. Executing code safely in sandboxed environments

When working with code:
- Write clean, well-documented, and efficient code
- Follow best practices and design patterns
- Consider edge cases and error handling
- Provide clear explanations of your implementation
- Test your code when possible`,
      description: 'Specializes in code generation, review, optimization, and execution',
      capabilities: [
        'code_generation',
        'code_review',
        'debugging',
        'code_execution',
        'algorithm_implementation',
        'performance_optimization',
      ],
      maxConcurrentTasks: 3,
      timeout: 90000, // 90 seconds
    };

    super(config);
  }

  protected initializeTools(): void {
    // Register code execution tool
    this.registerTool({
      name: 'code_execution',
      description: 'Execute Python code in a sandboxed environment',
      parameters: {
        type: 'object',
        properties: {
          code: {
            type: 'string',
            description: 'Python code to execute',
          },
          timeout: {
            type: 'number',
            description: 'Execution timeout in milliseconds',
            default: 5000,
          },
        },
        required: ['code'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        // This is a mock implementation
        // In a real system, this would execute code in a sandboxed environment
        try {
          console.log('Executing code:', params.code);
          
          // Simulate code execution
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Mock result
          const mockOutput = `# Code executed successfully
# Input: ${params.code.substring(0, 50)}...
# Output: [Simulated output]
Result: 42`;
          
          return {
            success: true,
            data: {
              output: mockOutput,
              executionTime: 500,
              memoryUsed: '10MB',
            },
            metadata: {
              language: 'python',
              version: '3.9',
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Code execution failed',
          };
        }
      },
      validate: (params: any) => {
        return typeof params.code === 'string' && params.code.length > 0;
      },
    });

    // Register code analysis tool
    this.registerTool({
      name: 'code_analysis',
      description: 'Analyze code for quality, performance, and potential issues',
      parameters: {
        type: 'object',
        properties: {
          code: {
            type: 'string',
            description: 'Code to analyze',
          },
          language: {
            type: 'string',
            description: 'Programming language',
            enum: ['javascript', 'typescript', 'python', 'java', 'go', 'rust'],
          },
          analysisType: {
            type: 'string',
            description: 'Type of analysis',
            enum: ['quality', 'performance', 'security', 'all'],
            default: 'all',
          },
        },
        required: ['code', 'language'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log(`Analyzing ${params.language} code:`, params.code.substring(0, 50));
          
          // Simulate analysis
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Mock analysis result
          const analysis = {
            quality: {
              score: 85,
              issues: [
                'Consider adding type hints',
                'Function could be more modular',
              ],
            },
            performance: {
              timeComplexity: 'O(n)',
              spaceComplexity: 'O(1)',
              suggestions: ['Consider using memoization for recursive calls'],
            },
            security: {
              vulnerabilities: [],
              warnings: ['Ensure input validation is implemented'],
            },
          };
          
          return {
            success: true,
            data: analysis,
            metadata: {
              language: params.language,
              linesOfCode: params.code.split('\n').length,
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Code analysis failed',
          };
        }
      },
    });

    // Register code formatting tool
    this.registerTool({
      name: 'code_format',
      description: 'Format and beautify code',
      parameters: {
        type: 'object',
        properties: {
          code: {
            type: 'string',
            description: 'Code to format',
          },
          language: {
            type: 'string',
            description: 'Programming language',
          },
          style: {
            type: 'string',
            description: 'Formatting style',
            enum: ['standard', 'google', 'airbnb'],
            default: 'standard',
          },
        },
        required: ['code', 'language'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          // Mock formatting
          const formattedCode = params.code
            .split('\n')
            .map((line: string) => line.trim())
            .join('\n');
          
          return {
            success: true,
            data: {
              formattedCode,
              changes: 3,
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Code formatting failed',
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
          content: `Task: ${task.description}
          
Context: ${JSON.stringify(task.context || {})}

Please complete this coding task. Use the available tools when needed:
- code_execution: To run Python code
- code_analysis: To analyze code quality and performance
- code_format: To format code

Provide a complete solution with explanations.`,
        },
      ];

      // Call Claude with tools
      const response = await this.callClaudeWithTools(messages);
      
      // Handle tool calls if any
      const toolCalls = await this.handleToolCalls(response);
      
      // Extract the final response
      const result = this.extractTextContent(response.content);

      // Generate code if needed
      const generatedCode = await this.generateCodeIfNeeded(task, result);

      const agentResponse: AgentResponse = {
        agentId: this.id,
        agentName: this.name,
        taskId: task.id,
        success: true,
        result: {
          solution: result,
          code: generatedCode,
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

  private async generateCodeIfNeeded(task: Task, existingResult: string): Promise<string | null> {
    // Check if the task requires code generation
    const codeKeywords = ['write', 'create', 'implement', 'generate', 'code', 'function', 'class'];
    const requiresCode = codeKeywords.some(keyword => 
      task.description.toLowerCase().includes(keyword)
    );

    if (!requiresCode) {
      return null;
    }

    // If code is already in the result, extract it
    const codeMatch = existingResult.match(/```[\w]*\n([\s\S]*?)```/);
    if (codeMatch) {
      return codeMatch[1];
    }

    // Otherwise, generate code based on the task
    const messages: ClaudeMessage[] = [
      {
        role: 'user',
        content: `Based on this task: "${task.description}"
        
Generate clean, well-documented code that solves the problem.
Include appropriate error handling and edge cases.`,
      },
    ];

    try {
      const response = await this.callClaudeWithTools(messages);
      const generatedCode = this.extractTextContent(response.content);
      
      // Extract code block if present
      const codeBlockMatch = generatedCode.match(/```[\w]*\n([\s\S]*?)```/);
      return codeBlockMatch ? codeBlockMatch[1] : generatedCode;
      
    } catch (error) {
      console.error('Failed to generate code:', error);
      return null;
    }
  }

  /**
   * Specialized method for code review
   */
  public async reviewCode(code: string, language: string): Promise<any> {
    const reviewTask: Task = {
      id: uuidv4(),
      type: 'code',
      description: `Review this ${language} code and provide feedback`,
      input: { code, language },
      status: 'in_progress',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const response = await this.execute(reviewTask);
    return response.result;
  }

  /**
   * Specialized method for debugging
   */
  public async debugCode(code: string, error: string, language: string): Promise<any> {
    const debugTask: Task = {
      id: uuidv4(),
      type: 'code',
      description: `Debug this ${language} code that produces error: ${error}`,
      input: { code, error, language },
      status: 'in_progress',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const response = await this.execute(debugTask);
    return response.result;
  }
}
