# Claude Multi-Agent Chat System

A comprehensive testing platform for Claude's multi-agent collaboration and tool-calling capabilities. This system demonstrates how multiple specialized AI agents can work together to solve complex tasks using all of Claude's available tools.

## Features

- **Multi-Agent Architecture**: Orchestrator and specialized agents working in coordination
- **Full Tool Support**: Implements all Claude tools including:
  - Code Execution
  - Web Search & Fetch
  - File Operations
  - Memory Management
  - Computer Use
  - Bash Commands
  - MCP Connectors
- **Real-time Visualization**: Live display of agent thinking, tool calls, and execution
- **WebSocket Streaming**: Real-time updates using Socket.IO
- **Performance Metrics**: Track agent performance and tool usage statistics

## Architecture

### Agent System
- **OrchestratorAgent**: Coordinates task decomposition and agent delegation
- **CodeAgent**: Handles code generation, execution, and analysis
- **ResearchAgent**: Performs web searches and information gathering
- **AnalysisAgent**: Data analysis and visualization
- **FileAgent**: File system operations
- **SystemAgent**: System commands and environment control

### UI Layout
- **Left Panel**: Chat interface for user interaction
- **Right Panel**: Real-time agent activity visualization with tabs for:
  - Activities: Live agent actions
  - Thinking: Thought processes and reasoning
  - Tool Calls: Tool execution details
  - Metrics: Performance statistics

## Setup

### Prerequisites
- Node.js 18+ 
- pnpm package manager
- Anthropic API Key

### Installation

1. Clone the repository:
```bash
cd claude-multi-agent-chat
```

2. Install dependencies:
```bash
pnpm install
```

3. Configure environment variables:
```bash
cp env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY
```

4. (Optional) Configure proxy if needed:
```bash
# Edit .env.local and add proxy settings
HTTPS_PROXY=http://your-proxy-server:port
HTTP_PROXY=http://your-proxy-server:port
```

For detailed proxy setup instructions, see [PROXY_SETUP.md](./PROXY_SETUP.md)

### Running the Application

1. Start both Next.js and WebSocket server:
```bash
pnpm dev:all
```

Or run them separately:

```bash
# Terminal 1 - Next.js app
pnpm dev

# Terminal 2 - WebSocket server
pnpm dev:socket
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

## Usage

1. **Start a Conversation**: Type a message in the chat input to test multi-agent collaboration
2. **Observe Agent Activity**: Watch the right panel for real-time agent thinking and actions
3. **Tool Execution**: See how agents use various tools to complete tasks
4. **Metrics**: Switch to the Metrics tab to view performance statistics

### Example Prompts

- "Write a Python function to calculate Fibonacci numbers and test it"
- "Research the latest AI developments and summarize them"
- "Analyze this data and create visualizations"
- "Help me debug this code: [paste code]"
- "Create a web scraper for news articles"

## Development

### Project Structure
```
/app                # Next.js app directory
  /api             # API routes
  /chat            # Chat interface pages
/components        # React components
  /chat            # Chat-specific components
  /ui              # Shadcn UI components
/lib               # Core logic
  /agents          # Agent implementations
  /tools           # Tool implementations
  /claude          # Claude API integration
  /websocket       # WebSocket utilities
  /types           # TypeScript types
/server            # WebSocket server
```

### Adding New Agents

1. Create a new agent class extending `BaseAgent`:
```typescript
export class MyAgent extends BaseAgent {
  protected initializeTools(): void {
    // Register agent-specific tools
  }
  
  public async execute(task: Task): Promise<AgentResponse> {
    // Implement task execution logic
  }
}
```

2. Register the agent with the orchestrator:
```typescript
orchestrator.registerAgent(new MyAgent());
```

### Adding New Tools

1. Implement the Tool interface:
```typescript
const myTool: Tool = {
  name: 'my_tool',
  description: 'Tool description',
  parameters: { /* schema */ },
  execute: async (params) => { /* implementation */ }
};
```

2. Register the tool with appropriate agents:
```typescript
agent.registerTool(myTool);
```

## Testing

Run the test suite:
```bash
pnpm test
```

## Deployment

### Vercel Deployment
1. Deploy the Next.js app to Vercel
2. Deploy the WebSocket server separately (e.g., Railway, Render)
3. Update environment variables with production URLs

### Environment Variables
- `ANTHROPIC_API_KEY`: Your Claude API key (required)
- `NEXT_PUBLIC_WEBSOCKET_URL`: WebSocket server URL
- `DATABASE_URL`: PostgreSQL connection string (optional)
- `REDIS_URL`: Redis connection string (optional)

## Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT

## Support

For issues and questions, please open a GitHub issue.