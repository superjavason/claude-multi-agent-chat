import { Tool, ToolResult } from '@/lib/types';
import axios from 'axios';

/**
 * Web Search Tool
 * Searches the web for information using a search API
 */
export const webSearchTool: Tool = {
  name: 'web_search',
  description: 'Search the web for current information',
  parameters: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'The search query',
      },
      numResults: {
        type: 'number',
        description: 'Number of results to return',
        default: 5,
      },
    },
    required: ['query'],
  },
  execute: async (params): Promise<ToolResult> => {
    try {
      // In production, this would call a real search API
      // For demo, we return mock results
      const mockResults = [];
      for (let i = 1; i <= (params.numResults || 5); i++) {
        mockResults.push({
          title: `Search Result ${i} for "${params.query}"`,
          url: `https://example.com/result${i}`,
          snippet: `This is a relevant snippet for ${params.query}...`,
        });
      }
      
      return {
        success: true,
        data: {
          query: params.query,
          results: mockResults,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Search failed',
      };
    }
  },
};

/**
 * Memory Tool
 * Stores and retrieves information across conversations
 */
export const memoryTool: Tool = {
  name: 'memory',
  description: 'Store and retrieve information across conversations',
  parameters: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['store', 'retrieve', 'update', 'delete'],
        description: 'The memory action to perform',
      },
      key: {
        type: 'string',
        description: 'The memory key',
      },
      value: {
        type: 'string',
        description: 'The value to store (for store/update actions)',
      },
    },
    required: ['action', 'key'],
  },
  execute: async (params): Promise<ToolResult> => {
    // In-memory storage for demonstration
    // In production, this would use a database
    const memoryStore = (global as any).memoryStore || new Map();
    (global as any).memoryStore = memoryStore;

    try {
      switch (params.action) {
        case 'store':
          memoryStore.set(params.key, params.value);
          return {
            success: true,
            data: { message: `Stored value for key: ${params.key}` },
          };
          
        case 'retrieve':
          const value = memoryStore.get(params.key);
          return {
            success: true,
            data: { key: params.key, value: value || null },
          };
          
        case 'update':
          if (!memoryStore.has(params.key)) {
            return {
              success: false,
              error: `Key not found: ${params.key}`,
            };
          }
          memoryStore.set(params.key, params.value);
          return {
            success: true,
            data: { message: `Updated value for key: ${params.key}` },
          };
          
        case 'delete':
          const existed = memoryStore.delete(params.key);
          return {
            success: true,
            data: { message: existed ? `Deleted key: ${params.key}` : `Key not found: ${params.key}` },
          };
          
        default:
          return {
            success: false,
            error: `Unknown action: ${params.action}`,
          };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Memory operation failed',
      };
    }
  },
};

/**
 * Bash Tool
 * Executes bash commands (simulated for safety)
 */
export const bashTool: Tool = {
  name: 'bash',
  description: 'Execute bash commands',
  parameters: {
    type: 'object',
    properties: {
      command: {
        type: 'string',
        description: 'The bash command to execute',
      },
    },
    required: ['command'],
  },
  execute: async (params): Promise<ToolResult> => {
    // For safety, we simulate bash execution
    // In production with proper sandboxing, this would actually execute
    const safeCommands = ['ls', 'pwd', 'echo', 'date', 'whoami'];
    const commandBase = params.command.split(' ')[0];
    
    if (!safeCommands.includes(commandBase)) {
      return {
        success: false,
        error: `Command '${commandBase}' is not allowed in demo mode`,
      };
    }
    
    // Simulate command execution
    const mockOutputs: Record<string, string> = {
      'ls': 'file1.txt\nfile2.txt\nfolder/',
      'pwd': '/home/user/project',
      'echo': params.command.replace('echo ', ''),
      'date': new Date().toString(),
      'whoami': 'demo-user',
    };
    
    return {
      success: true,
      data: {
        command: params.command,
        output: mockOutputs[commandBase] || 'Command executed',
        exitCode: 0,
      },
    };
  },
};

/**
 * File Tool
 * Handles file operations
 */
export const fileTool: Tool = {
  name: 'file',
  description: 'Read, write, and manipulate files',
  parameters: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['read', 'write', 'append', 'delete', 'list'],
        description: 'File operation to perform',
      },
      path: {
        type: 'string',
        description: 'File path',
      },
      content: {
        type: 'string',
        description: 'Content to write/append',
      },
    },
    required: ['action', 'path'],
  },
  execute: async (params): Promise<ToolResult> => {
    // Simulated file system
    const fileSystem = (global as any).fileSystem || new Map();
    (global as any).fileSystem = fileSystem;
    
    try {
      switch (params.action) {
        case 'read':
          const content = fileSystem.get(params.path);
          if (!content) {
            return {
              success: false,
              error: `File not found: ${params.path}`,
            };
          }
          return {
            success: true,
            data: { path: params.path, content },
          };
          
        case 'write':
          fileSystem.set(params.path, params.content || '');
          return {
            success: true,
            data: { message: `File written: ${params.path}` },
          };
          
        case 'append':
          const existing = fileSystem.get(params.path) || '';
          fileSystem.set(params.path, existing + (params.content || ''));
          return {
            success: true,
            data: { message: `Content appended to: ${params.path}` },
          };
          
        case 'delete':
          const deleted = fileSystem.delete(params.path);
          return {
            success: true,
            data: { message: deleted ? `File deleted: ${params.path}` : `File not found: ${params.path}` },
          };
          
        case 'list':
          const files = Array.from(fileSystem.keys());
          return {
            success: true,
            data: { files },
          };
          
        default:
          return {
            success: false,
            error: `Unknown action: ${params.action}`,
          };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'File operation failed',
      };
    }
  },
};

/**
 * Text Editor Tool
 * Advanced text editing operations
 */
export const textEditorTool: Tool = {
  name: 'text_editor',
  description: 'Perform text editing operations',
  parameters: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['replace', 'insert', 'delete', 'find'],
        description: 'Editing action',
      },
      text: {
        type: 'string',
        description: 'The text to edit',
      },
      target: {
        type: 'string',
        description: 'Target text or pattern',
      },
      replacement: {
        type: 'string',
        description: 'Replacement text',
      },
      position: {
        type: 'number',
        description: 'Position for insert/delete operations',
      },
    },
    required: ['action', 'text'],
  },
  execute: async (params): Promise<ToolResult> => {
    try {
      let result = params.text;
      
      switch (params.action) {
        case 'replace':
          if (!params.target || params.replacement === undefined) {
            return {
              success: false,
              error: 'Replace action requires target and replacement',
            };
          }
          result = params.text.replace(new RegExp(params.target, 'g'), params.replacement);
          break;
          
        case 'insert':
          if (params.position === undefined || !params.replacement) {
            return {
              success: false,
              error: 'Insert action requires position and replacement',
            };
          }
          result = params.text.slice(0, params.position) + 
                  params.replacement + 
                  params.text.slice(params.position);
          break;
          
        case 'delete':
          if (!params.target) {
            return {
              success: false,
              error: 'Delete action requires target',
            };
          }
          result = params.text.replace(new RegExp(params.target, 'g'), '');
          break;
          
        case 'find':
          if (!params.target) {
            return {
              success: false,
              error: 'Find action requires target',
            };
          }
          const matches = params.text.match(new RegExp(params.target, 'g'));
          return {
            success: true,
            data: {
              found: matches ? matches.length : 0,
              matches: matches || [],
            },
          };
          
        default:
          return {
            success: false,
            error: `Unknown action: ${params.action}`,
          };
      }
      
      return {
        success: true,
        data: {
          original: params.text,
          result,
          changes: params.text !== result,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Text editing failed',
      };
    }
  },
};

/**
 * Export all tools
 */
export const allTools: Tool[] = [
  webSearchTool,
  memoryTool,
  bashTool,
  fileTool,
  textEditorTool,
];

/**
 * Get tool by name
 */
export function getToolByName(name: string): Tool | undefined {
  return allTools.find(tool => tool.name === name);
}

/**
 * Register custom tool
 */
export function registerCustomTool(tool: Tool): void {
  const existing = allTools.findIndex(t => t.name === tool.name);
  if (existing >= 0) {
    allTools[existing] = tool;
  } else {
    allTools.push(tool);
  }
}
