import { NextRequest, NextResponse } from 'next/server';
import { OrchestratorAgent } from '@/lib/agents/OrchestratorAgent';
import { CodeAgent } from '@/lib/agents/CodeAgent';
import { ResearchAgent } from '@/lib/agents/ResearchAgent';
import { AnalysisAgent } from '@/lib/agents/AnalysisAgent';
import { FileAgent } from '@/lib/agents/FileAgent';
import { SystemAgent } from '@/lib/agents/SystemAgent';
import { Task, EventType } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

// Initialize agents (in production, this would be done differently)
const orchestrator = new OrchestratorAgent();
const codeAgent = new CodeAgent();
const researchAgent = new ResearchAgent();
const analysisAgent = new AnalysisAgent();
const fileAgent = new FileAgent();
const systemAgent = new SystemAgent();

// Register all specialized agents with orchestrator
orchestrator.registerAgent(codeAgent);
orchestrator.registerAgent(researchAgent);
orchestrator.registerAgent(analysisAgent);
orchestrator.registerAgent(fileAgent);
orchestrator.registerAgent(systemAgent);

export async function POST(request: NextRequest) {
  try {
    const { message, sessionId } = await request.json();
    
    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Create a task from the user message
    const task: Task = {
      id: uuidv4(),
      type: 'orchestrate',
      description: message,
      input: { userMessage: message },
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Get WebSocket server instance to send real-time updates
    const wsServer = (global as any).wsServer;
    
    if (wsServer && sessionId) {
      // Send initial processing notification
      wsServer.sendAgentThinking(sessionId, {
        agentId: orchestrator.id,
        agentName: orchestrator.name,
        timestamp: new Date(),
        thoughts: ['Analyzing user request...'],
        reasoning: 'Processing the task to determine the best approach',
        decision: 'Delegating to appropriate agents',
        confidence: 0.9,
      });
    }

    // Execute the task with the orchestrator
    const response = await orchestrator.execute(task);

    // Send the final response through WebSocket
    if (wsServer && sessionId) {
      wsServer.sendAgentResponse(sessionId, response);
    }

    return NextResponse.json({
      success: true,
      response,
    });
    
  } catch (error) {
    console.error('Chat API error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to process message',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Return system status
  const status = orchestrator.getSystemStatus();
  
  return NextResponse.json({
    status: 'online',
    agents: status,
    timestamp: new Date(),
  });
}
