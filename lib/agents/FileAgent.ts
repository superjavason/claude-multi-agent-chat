import { BaseAgent } from './BaseAgent';
import { v4 as uuidv4 } from 'uuid';
import {
  Task,
  AgentResponse,
  AgentConfig,
  ClaudeMessage,
  ToolResult,
} from '@/lib/types';
import { fileTool, textEditorTool } from '@/lib/tools';

export class FileAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      id: uuidv4(),
      name: 'FileAgent',
      role: 'File Operations Specialist',
      systemPrompt: `You are a File Operations Specialist Agent responsible for:
1. Reading, writing, and managing files
2. File format conversions and transformations
3. Directory operations and file organization
4. Text processing and manipulation
5. File search and content extraction
6. Batch file operations

When working with files:
- Handle files safely and efficiently
- Preserve data integrity
- Use appropriate encoding
- Validate file operations
- Provide clear feedback on operations
- Consider file size and performance`,
      description: 'Specializes in file system operations and text manipulation',
      capabilities: [
        'file_read_write',
        'file_management',
        'text_processing',
        'directory_operations',
        'file_search',
        'batch_operations',
      ],
      maxConcurrentTasks: 5,
      timeout: 60000, // 60 seconds
    };

    super(config);
  }

  protected initializeTools(): void {
    // Register the file tool from the shared tools
    this.registerTool(fileTool);
    
    // Register the text editor tool
    this.registerTool(textEditorTool);

    // Register directory operations tool
    this.registerTool({
      name: 'directory_operations',
      description: 'Perform directory operations',
      parameters: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['create', 'delete', 'list', 'move', 'copy'],
            description: 'Directory operation',
          },
          path: {
            type: 'string',
            description: 'Directory path',
          },
          destination: {
            type: 'string',
            description: 'Destination path (for move/copy)',
          },
          recursive: {
            type: 'boolean',
            description: 'Recursive operation',
            default: false,
          },
        },
        required: ['action', 'path'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Directory operation:', params.action, params.path);
          
          // Simulate directory operation
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Mock results based on action
          let result: any;
          switch (params.action) {
            case 'create':
              result = { message: `Directory created: ${params.path}` };
              break;
            case 'delete':
              result = { message: `Directory deleted: ${params.path}` };
              break;
            case 'list':
              result = {
                path: params.path,
                contents: [
                  { name: 'file1.txt', type: 'file', size: 1024 },
                  { name: 'file2.js', type: 'file', size: 2048 },
                  { name: 'subfolder', type: 'directory', size: 0 },
                ],
              };
              break;
            case 'move':
              result = { message: `Moved ${params.path} to ${params.destination}` };
              break;
            case 'copy':
              result = { message: `Copied ${params.path} to ${params.destination}` };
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
            error: error instanceof Error ? error.message : 'Directory operation failed',
          };
        }
      },
    });

    // Register file search tool
    this.registerTool({
      name: 'file_search',
      description: 'Search for files and content',
      parameters: {
        type: 'object',
        properties: {
          pattern: {
            type: 'string',
            description: 'Search pattern or regex',
          },
          searchIn: {
            type: 'string',
            enum: ['filename', 'content', 'both'],
            default: 'both',
          },
          path: {
            type: 'string',
            description: 'Starting directory for search',
            default: '.',
          },
          maxResults: {
            type: 'number',
            description: 'Maximum number of results',
            default: 10,
          },
        },
        required: ['pattern'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Searching for:', params.pattern);
          
          // Simulate file search
          await new Promise(resolve => setTimeout(resolve, 800));
          
          // Mock search results
          const results = [
            {
              path: '/project/src/index.js',
              matches: ['const pattern = "example"'],
              lineNumbers: [15],
            },
            {
              path: '/project/test/test.js',
              matches: ['// Pattern matching test'],
              lineNumbers: [42],
            },
          ];
          
          return {
            success: true,
            data: {
              pattern: params.pattern,
              results: results.slice(0, params.maxResults),
              totalMatches: results.length,
            },
            metadata: {
              searchIn: params.searchIn,
              searchPath: params.path,
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'File search failed',
          };
        }
      },
    });

    // Register batch operations tool
    this.registerTool({
      name: 'batch_file_operation',
      description: 'Perform operations on multiple files',
      parameters: {
        type: 'object',
        properties: {
          operation: {
            type: 'string',
            enum: ['rename', 'delete', 'copy', 'move', 'transform'],
            description: 'Operation to perform',
          },
          files: {
            type: 'array',
            description: 'List of file paths',
            items: { type: 'string' },
          },
          options: {
            type: 'object',
            description: 'Operation-specific options',
          },
        },
        required: ['operation', 'files'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log(`Batch ${params.operation} on ${params.files.length} files`);
          
          // Simulate batch operation
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Mock results
          const results = params.files.map((file: string) => ({
            file,
            success: true,
            message: `${params.operation} completed`,
          }));
          
          return {
            success: true,
            data: {
              operation: params.operation,
              processed: params.files.length,
              results,
            },
            metadata: {
              startTime: new Date().toISOString(),
              duration: 1000,
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Batch operation failed',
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
          content: `File Operation Task: ${task.description}
          
Context: ${JSON.stringify(task.context || {})}

Please complete this file operation task. Use the available tools:
- file: For file read/write operations
- text_editor: For text manipulation
- directory_operations: For directory management
- file_search: To search files and content
- batch_file_operation: For bulk operations

Provide clear feedback on all operations performed.`,
        },
      ];

      // Call Claude with tools
      const response = await this.callClaudeWithTools(messages);
      
      // Handle tool calls if any
      const toolCalls = await this.handleToolCalls(response);
      
      // Extract the final response
      const result = this.extractTextContent(response.content);

      // Generate operation summary
      const summary = this.generateOperationSummary(toolCalls);

      const agentResponse: AgentResponse = {
        agentId: this.id,
        agentName: this.name,
        taskId: task.id,
        success: true,
        result: {
          operations: result,
          summary: summary,
          filesModified: this.getModifiedFiles(toolCalls),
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

  private generateOperationSummary(toolCalls: any[]): any {
    const summary = {
      totalOperations: toolCalls.length,
      successfulOperations: toolCalls.filter(tc => tc.result?.success).length,
      failedOperations: toolCalls.filter(tc => !tc.result?.success).length,
      operationTypes: {} as Record<string, number>,
    };

    toolCalls.forEach(tc => {
      summary.operationTypes[tc.toolName] = (summary.operationTypes[tc.toolName] || 0) + 1;
    });

    return summary;
  }

  private getModifiedFiles(toolCalls: any[]): string[] {
    const files = new Set<string>();
    
    toolCalls.forEach(tc => {
      if (tc.parameters?.path) {
        files.add(tc.parameters.path);
      }
      if (tc.parameters?.files) {
        tc.parameters.files.forEach((file: string) => files.add(file));
      }
    });
    
    return Array.from(files);
  }

  /**
   * Specialized method for bulk rename
   */
  public async bulkRename(pattern: string, replacement: string, directory: string): Promise<any> {
    const renameTask: Task = {
      id: uuidv4(),
      type: 'file',
      description: `Bulk rename files matching "${pattern}" to "${replacement}" in ${directory}`,
      input: { pattern, replacement, directory },
      status: 'in_progress',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const response = await this.execute(renameTask);
    return response.result;
  }

  /**
   * Specialized method for file organization
   */
  public async organizeFiles(directory: string, strategy: 'type' | 'date' | 'size'): Promise<any> {
    const organizeTask: Task = {
      id: uuidv4(),
      type: 'file',
      description: `Organize files in ${directory} by ${strategy}`,
      input: { directory, strategy },
      status: 'in_progress',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const response = await this.execute(organizeTask);
    return response.result;
  }
}

