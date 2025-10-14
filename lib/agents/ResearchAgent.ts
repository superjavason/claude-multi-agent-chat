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

export class ResearchAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      id: uuidv4(),
      name: 'ResearchAgent',
      role: 'Research Specialist',
      systemPrompt: `You are a Research Specialist Agent responsible for:
1. Conducting comprehensive web searches for information
2. Gathering and synthesizing data from multiple sources
3. Fact-checking and verifying information
4. Creating summaries and research reports
5. Finding relevant documentation and resources
6. Analyzing trends and patterns in data

When conducting research:
- Use multiple search queries to get comprehensive results
- Verify information from multiple sources
- Provide citations and sources
- Distinguish between facts and opinions
- Consider recency and relevance of information
- Present findings in a clear, organized manner`,
      description: 'Specializes in information gathering, research, and data synthesis',
      capabilities: [
        'web_search',
        'information_synthesis',
        'fact_checking',
        'trend_analysis',
        'source_verification',
        'report_generation',
      ],
      maxConcurrentTasks: 5,
      timeout: 60000, // 60 seconds
    };

    super(config);
  }

  protected initializeTools(): void {
    // Register web search tool
    this.registerTool({
      name: 'web_search',
      description: 'Search the web for information',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Search query',
          },
          numResults: {
            type: 'number',
            description: 'Number of results to return',
            default: 5,
          },
          searchType: {
            type: 'string',
            description: 'Type of search',
            enum: ['general', 'news', 'academic', 'images'],
            default: 'general',
          },
        },
        required: ['query'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Searching web for:', params.query);
          
          // Simulate web search
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Mock search results
          const mockResults = [
            {
              title: `Result 1 for "${params.query}"`,
              url: 'https://example.com/1',
              snippet: 'This is a relevant snippet containing information about the search query...',
              date: '2024-01-15',
            },
            {
              title: `Result 2 for "${params.query}"`,
              url: 'https://example.com/2',
              snippet: 'Another important finding related to the topic...',
              date: '2024-01-14',
            },
            {
              title: `Result 3 for "${params.query}"`,
              url: 'https://example.com/3',
              snippet: 'Additional context and information discovered...',
              date: '2024-01-13',
            },
          ];
          
          return {
            success: true,
            data: {
              query: params.query,
              results: mockResults.slice(0, params.numResults || 5),
              totalResults: 100,
              searchTime: 1.2,
            },
            metadata: {
              searchType: params.searchType || 'general',
              timestamp: new Date().toISOString(),
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Web search failed',
          };
        }
      },
    });

    // Register web fetch tool
    this.registerTool({
      name: 'web_fetch',
      description: 'Fetch and extract content from a web page',
      parameters: {
        type: 'object',
        properties: {
          url: {
            type: 'string',
            description: 'URL to fetch',
          },
          extractType: {
            type: 'string',
            description: 'Type of content to extract',
            enum: ['text', 'links', 'images', 'all'],
            default: 'text',
          },
        },
        required: ['url'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Fetching content from:', params.url);
          
          // Simulate web fetch
          await new Promise(resolve => setTimeout(resolve, 800));
          
          // Mock fetched content
          const mockContent = {
            title: 'Example Page Title',
            content: 'This is the main content of the web page. It contains relevant information that was requested...',
            links: ['https://example.com/link1', 'https://example.com/link2'],
            images: ['image1.jpg', 'image2.jpg'],
            metadata: {
              author: 'John Doe',
              publishDate: '2024-01-15',
              lastModified: '2024-01-15',
            },
          };
          
          return {
            success: true,
            data: mockContent,
            metadata: {
              url: params.url,
              fetchTime: 800,
              contentLength: mockContent.content.length,
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Web fetch failed',
          };
        }
      },
    });

    // Register fact check tool
    this.registerTool({
      name: 'fact_check',
      description: 'Verify facts and check credibility of information',
      parameters: {
        type: 'object',
        properties: {
          statement: {
            type: 'string',
            description: 'Statement to fact-check',
          },
          sources: {
            type: 'array',
            description: 'Sources to check against',
            items: { type: 'string' },
          },
        },
        required: ['statement'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Fact-checking:', params.statement);
          
          // Simulate fact checking
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          // Mock fact check result
          const result = {
            statement: params.statement,
            verdict: 'Mostly True',
            confidence: 0.85,
            evidence: [
              {
                source: 'Source 1',
                supports: true,
                excerpt: 'Supporting evidence found...',
              },
              {
                source: 'Source 2',
                supports: true,
                excerpt: 'Additional confirmation...',
              },
            ],
            context: 'The statement is generally accurate with minor caveats.',
          };
          
          return {
            success: true,
            data: result,
            metadata: {
              checkedAt: new Date().toISOString(),
              sourcesChecked: 2,
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Fact check failed',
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
          content: `Research Task: ${task.description}
          
Context: ${JSON.stringify(task.context || {})}

Please conduct thorough research on this topic. Use the available tools:
- web_search: To find information online
- web_fetch: To extract content from specific pages
- fact_check: To verify important claims

Provide comprehensive findings with sources and citations.`,
        },
      ];

      // Call Claude with tools
      const response = await this.callClaudeWithTools(messages);
      
      // Handle tool calls if any
      const toolCalls = await this.handleToolCalls(response);
      
      // Extract the final response
      const result = this.extractTextContent(response.content);

      // Generate research report if needed
      const report = await this.generateResearchReport(task, result, toolCalls);

      const agentResponse: AgentResponse = {
        agentId: this.id,
        agentName: this.name,
        taskId: task.id,
        success: true,
        result: {
          findings: result,
          report: report,
          sources: this.extractSources(toolCalls),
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

  private async generateResearchReport(
    task: Task, 
    findings: string,
    toolCalls: any[]
  ): Promise<string> {
    // Generate a structured research report
    const messages: ClaudeMessage[] = [
      {
        role: 'user',
        content: `Based on the research task: "${task.description}"
        
And these findings:
${findings}

Tool results:
${JSON.stringify(toolCalls.map(tc => tc.result), null, 2)}

Generate a well-structured research report with:
1. Executive Summary
2. Key Findings
3. Supporting Evidence
4. Sources and Citations
5. Conclusions`,
      },
    ];

    try {
      const response = await this.callClaudeWithTools(messages);
      return this.extractTextContent(response.content);
    } catch (error) {
      console.error('Failed to generate research report:', error);
      return findings; // Return raw findings if report generation fails
    }
  }

  private extractSources(toolCalls: any[]): string[] {
    const sources: string[] = [];
    
    for (const call of toolCalls) {
      if (call.result?.data?.results) {
        // Extract URLs from search results
        for (const result of call.result.data.results) {
          if (result.url) {
            sources.push(result.url);
          }
        }
      }
      if (call.result?.metadata?.url) {
        // Add fetched URLs
        sources.push(call.result.metadata.url);
      }
    }
    
    return [...new Set(sources)]; // Remove duplicates
  }

  /**
   * Specialized method for trend analysis
   */
  public async analyzeTrends(topic: string, timeframe: string): Promise<any> {
    const trendTask: Task = {
      id: uuidv4(),
      type: 'research',
      description: `Analyze trends for "${topic}" over ${timeframe}`,
      input: { topic, timeframe },
      status: 'in_progress',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const response = await this.execute(trendTask);
    return response.result;
  }

  /**
   * Specialized method for competitive analysis
   */
  public async competitiveAnalysis(companies: string[]): Promise<any> {
    const analysisTask: Task = {
      id: uuidv4(),
      type: 'research',
      description: `Conduct competitive analysis for: ${companies.join(', ')}`,
      input: { companies },
      status: 'in_progress',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const response = await this.execute(analysisTask);
    return response.result;
  }
}
