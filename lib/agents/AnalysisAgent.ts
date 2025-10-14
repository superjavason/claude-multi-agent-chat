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

export class AnalysisAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      id: uuidv4(),
      name: 'AnalysisAgent',
      role: 'Analysis Specialist',
      systemPrompt: `You are an Analysis Specialist Agent responsible for:
1. Analyzing complex data sets and patterns
2. Creating data visualizations and charts
3. Performing statistical analysis and calculations
4. Identifying trends and insights
5. Generating comprehensive analytical reports
6. Making data-driven recommendations

When performing analysis:
- Look for patterns, correlations, and anomalies
- Use appropriate statistical methods
- Present findings clearly with visualizations
- Provide actionable insights
- Consider multiple perspectives
- Validate conclusions with evidence`,
      description: 'Specializes in data analysis, visualization, and insights generation',
      capabilities: [
        'data_analysis',
        'statistical_analysis',
        'data_visualization',
        'trend_identification',
        'report_generation',
        'predictive_analysis',
      ],
      maxConcurrentTasks: 3,
      timeout: 90000, // 90 seconds
    };

    super(config);
  }

  protected initializeTools(): void {
    // Register data analysis tool
    this.registerTool({
      name: 'data_analysis',
      description: 'Analyze data sets and extract insights',
      parameters: {
        type: 'object',
        properties: {
          data: {
            type: 'array',
            description: 'Data to analyze',
          },
          analysisType: {
            type: 'string',
            description: 'Type of analysis',
            enum: ['descriptive', 'diagnostic', 'predictive', 'prescriptive'],
            default: 'descriptive',
          },
          metrics: {
            type: 'array',
            description: 'Specific metrics to calculate',
            items: { 
              type: 'string',
              enum: ['mean', 'median', 'mode', 'std', 'variance', 'correlation', 'trend']
            },
          },
        },
        required: ['data'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Analyzing data:', params.data?.length, 'items');
          
          // Simulate data analysis
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Mock analysis results
          const results = {
            summary: {
              count: params.data?.length || 0,
              mean: 42.5,
              median: 40,
              mode: 35,
              std: 12.3,
              min: 10,
              max: 95,
            },
            insights: [
              'Data shows a normal distribution',
              'Positive trend identified over time',
              'No significant outliers detected',
            ],
            recommendations: [
              'Continue monitoring current trends',
              'Consider segmentation for deeper insights',
            ],
            confidence: 0.85,
          };
          
          return {
            success: true,
            data: results,
            metadata: {
              analysisType: params.analysisType || 'descriptive',
              dataPoints: params.data?.length || 0,
              timestamp: new Date().toISOString(),
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Data analysis failed',
          };
        }
      },
    });

    // Register visualization tool
    this.registerTool({
      name: 'create_visualization',
      description: 'Create data visualizations and charts',
      parameters: {
        type: 'object',
        properties: {
          data: {
            type: 'array',
            description: 'Data to visualize',
          },
          chartType: {
            type: 'string',
            description: 'Type of chart',
            enum: ['line', 'bar', 'pie', 'scatter', 'histogram', 'heatmap'],
            default: 'bar',
          },
          title: {
            type: 'string',
            description: 'Chart title',
          },
          options: {
            type: 'object',
            description: 'Additional chart options',
          },
        },
        required: ['data', 'chartType'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Creating', params.chartType, 'chart');
          
          // Simulate chart creation
          await new Promise(resolve => setTimeout(resolve, 800));
          
          // Mock chart configuration
          const chartConfig = {
            type: params.chartType,
            title: params.title || 'Data Visualization',
            data: {
              labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
              datasets: [{
                label: 'Values',
                data: [12, 19, 3, 5, 2],
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderColor: 'rgba(75, 192, 192, 1)',
              }],
            },
            options: {
              responsive: true,
              ...params.options,
            },
          };
          
          return {
            success: true,
            data: {
              chartConfig,
              imageUrl: `data:image/svg+xml;base64,[mock_chart_${params.chartType}]`,
            },
            metadata: {
              chartType: params.chartType,
              dataPoints: params.data?.length || 0,
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Visualization creation failed',
          };
        }
      },
    });

    // Register statistical test tool
    this.registerTool({
      name: 'statistical_test',
      description: 'Perform statistical tests on data',
      parameters: {
        type: 'object',
        properties: {
          data: {
            type: 'array',
            description: 'Data sets to test',
          },
          testType: {
            type: 'string',
            description: 'Type of statistical test',
            enum: ['t-test', 'anova', 'chi-square', 'correlation', 'regression'],
          },
          confidence: {
            type: 'number',
            description: 'Confidence level',
            default: 0.95,
          },
        },
        required: ['data', 'testType'],
      },
      execute: async (params: any): Promise<ToolResult> => {
        try {
          console.log('Performing', params.testType, 'test');
          
          // Simulate statistical test
          await new Promise(resolve => setTimeout(resolve, 1200));
          
          // Mock test results
          const results = {
            test: params.testType,
            statistic: 2.45,
            pValue: 0.032,
            significant: true,
            confidenceInterval: [0.12, 0.89],
            degreesOfFreedom: params.data?.length - 1 || 0,
            conclusion: 'Reject null hypothesis - significant difference found',
          };
          
          return {
            success: true,
            data: results,
            metadata: {
              confidence: params.confidence || 0.95,
              sampleSize: params.data?.length || 0,
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Statistical test failed',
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
          content: `Analysis Task: ${task.description}
          
Context: ${JSON.stringify(task.context || {})}

Please perform comprehensive analysis. Use the available tools:
- data_analysis: To analyze data and extract insights
- create_visualization: To create charts and graphs
- statistical_test: To perform statistical tests

Provide detailed findings with visualizations and recommendations.`,
        },
      ];

      // Call Claude with tools
      const response = await this.callClaudeWithTools(messages);
      
      // Handle tool calls if any
      const toolCalls = await this.handleToolCalls(response);
      
      // Extract the final response
      const result = this.extractTextContent(response.content);

      // Generate analysis report if needed
      const report = await this.generateAnalysisReport(task, result, toolCalls);

      const agentResponse: AgentResponse = {
        agentId: this.id,
        agentName: this.name,
        taskId: task.id,
        success: true,
        result: {
          analysis: result,
          report: report,
          visualizations: this.extractVisualizations(toolCalls),
          statistics: this.extractStatistics(toolCalls),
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

  private async generateAnalysisReport(
    task: Task, 
    analysis: string,
    toolCalls: any[]
  ): Promise<string> {
    const messages: ClaudeMessage[] = [
      {
        role: 'user',
        content: `Based on the analysis task: "${task.description}"
        
And these findings:
${analysis}

Tool results:
${JSON.stringify(toolCalls.map(tc => tc.result), null, 2)}

Generate a professional analysis report with:
1. Executive Summary
2. Methodology
3. Key Findings
4. Data Visualizations
5. Statistical Analysis
6. Recommendations
7. Conclusions`,
      },
    ];

    try {
      const response = await this.callClaudeWithTools(messages);
      return this.extractTextContent(response.content);
    } catch (error) {
      console.error('Failed to generate analysis report:', error);
      return analysis;
    }
  }

  private extractVisualizations(toolCalls: any[]): any[] {
    return toolCalls
      .filter(call => call.toolName === 'create_visualization' && call.result?.data)
      .map(call => call.result.data);
  }

  private extractStatistics(toolCalls: any[]): any[] {
    return toolCalls
      .filter(call => 
        (call.toolName === 'data_analysis' || call.toolName === 'statistical_test') 
        && call.result?.data
      )
      .map(call => call.result.data);
  }

  /**
   * Specialized method for trend analysis
   */
  public async analyzeTrends(data: any[], timeframe: string): Promise<any> {
    const trendTask: Task = {
      id: uuidv4(),
      type: 'analysis',
      description: `Analyze trends in the data over ${timeframe}`,
      input: { data, timeframe },
      status: 'in_progress',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const response = await this.execute(trendTask);
    return response.result;
  }

  /**
   * Specialized method for comparative analysis
   */
  public async compareDatasets(datasets: any[]): Promise<any> {
    const compareTask: Task = {
      id: uuidv4(),
      type: 'analysis',
      description: `Compare ${datasets.length} datasets and identify differences`,
      input: { datasets },
      status: 'in_progress',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const response = await this.execute(compareTask);
    return response.result;
  }
}

