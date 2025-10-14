#!/usr/bin/env tsx

/**
 * Test script for Claude Multi-Agent Chat System
 * Tests various agent capabilities and tool calls
 */

import axios from 'axios';
import { io, Socket } from 'socket.io-client';

const API_URL = 'http://localhost:3000/api/chat';
const WS_URL = 'http://localhost:3001';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

class MultiAgentTester {
  private socket: Socket | null = null;
  private sessionId: string;
  private testResults: Array<{
    name: string;
    success: boolean;
    duration: number;
    error?: string;
  }> = [];

  constructor() {
    this.sessionId = `test-session-${Date.now()}`;
  }

  private log(message: string, color: string = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
  }

  // Connect to WebSocket server
  async connectWebSocket(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.log('🔌 Connecting to WebSocket server...', colors.cyan);
      
      this.socket = io(WS_URL, {
        query: { sessionId: this.sessionId }
      });

      this.socket.on('connect', () => {
        this.log('✅ WebSocket connected', colors.green);
        this.setupEventListeners();
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        this.log(`❌ WebSocket connection failed: ${error.message}`, colors.red);
        reject(error);
      });

      // Timeout after 5 seconds
      setTimeout(() => {
        if (this.socket && !this.socket.connected) {
          reject(new Error('WebSocket connection timeout'));
        }
      }, 5000);
    });
  }

  // Setup WebSocket event listeners
  private setupEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('agent_thinking', (data) => {
      this.log(`  🤔 ${data.agentName}: Thinking...`, colors.blue);
    });

    this.socket.on('tool_calling', (data) => {
      this.log(`  🔧 Tool: ${data.toolName} (${data.status})`, colors.yellow);
    });

    this.socket.on('tool_result', (data) => {
      if (data.success) {
        this.log(`  ✓ Tool result received`, colors.green);
      }
    });

    this.socket.on('agent_response', (data) => {
      this.log(`  💬 ${data.agentName || 'System'}: Response received`, colors.cyan);
    });

    this.socket.on('error', (data) => {
      this.log(`  ❌ Error: ${data.error || data.message}`, colors.red);
    });
  }

  // Test a specific agent task
  async testTask(description: string, taskName: string): Promise<void> {
    this.log(`\n${colors.bright}📋 Testing: ${taskName}${colors.reset}`, colors.bright);
    console.log('━'.repeat(50));
    
    const startTime = Date.now();
    
    try {
      const response = await axios.post(API_URL, {
        message: description,
        sessionId: this.sessionId
      }, {
        timeout: 30000 // 30 second timeout
      });

      const duration = Date.now() - startTime;

      if (response.data.success) {
        this.log(`✅ Task completed successfully (${duration}ms)`, colors.green);
        
        // Display summary
        const result = response.data.response;
        console.log(`   Agent: ${colors.cyan}${result.agentName}${colors.reset}`);
        console.log(`   Duration: ${colors.yellow}${result.duration}ms${colors.reset}`);
        console.log(`   Tools used: ${colors.yellow}${result.toolCalls?.length || 0}${colors.reset}`);
        
        if (result.result?.summary) {
          const summary = result.result.summary.substring(0, 100);
          console.log(`   Summary: ${colors.blue}${summary}...${colors.reset}`);
        }

        this.testResults.push({
          name: taskName,
          success: true,
          duration
        });
      } else {
        throw new Error(response.data.error || 'Unknown error');
      }
    } catch (error: any) {
      const duration = Date.now() - startTime;
      const errorMessage = error.response?.data?.error || error.message;
      
      this.log(`❌ Task failed: ${errorMessage}`, colors.red);
      
      this.testResults.push({
        name: taskName,
        success: false,
        duration,
        error: errorMessage
      });
    }

    // Wait a bit between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Run all tests
  async runTests(): Promise<void> {
    this.log('\n🚀 Starting Claude Multi-Agent Chat System Tests', colors.bright);
    console.log('═'.repeat(50));

    const tests = [
      {
        name: 'Code Generation',
        description: 'Write a Python function to calculate the Fibonacci sequence'
      },
      {
        name: 'Web Research',
        description: 'Research the latest developments in quantum computing'
      },
      {
        name: 'Data Analysis',
        description: 'Analyze this dataset: [15, 23, 42, 18, 36, 29] and identify patterns'
      },
      {
        name: 'File Operations',
        description: 'Create a JSON file with user profile data'
      },
      {
        name: 'System Monitoring',
        description: 'Check current system performance metrics'
      },
      {
        name: 'Complex Collaboration',
        description: 'Write code to fetch weather data, analyze trends, and create a report'
      }
    ];

    for (const test of tests) {
      await this.testTask(test.description, test.name);
    }

    // Display test summary
    this.displaySummary();
  }

  // Display test summary
  private displaySummary(): void {
    console.log('\n' + '═'.repeat(50));
    this.log('📊 Test Summary', colors.bright);
    console.log('─'.repeat(50));

    const passed = this.testResults.filter(r => r.success).length;
    const failed = this.testResults.filter(r => !r.success).length;
    const total = this.testResults.length;
    const avgDuration = Math.round(
      this.testResults.reduce((sum, r) => sum + r.duration, 0) / total
    );

    console.log(`Total Tests: ${colors.cyan}${total}${colors.reset}`);
    console.log(`Passed: ${colors.green}${passed}${colors.reset}`);
    console.log(`Failed: ${colors.red}${failed}${colors.reset}`);
    console.log(`Average Duration: ${colors.yellow}${avgDuration}ms${colors.reset}`);
    
    console.log('\nDetailed Results:');
    this.testResults.forEach((result, index) => {
      const icon = result.success ? '✅' : '❌';
      const color = result.success ? colors.green : colors.red;
      console.log(`  ${index + 1}. ${icon} ${color}${result.name}${colors.reset} (${result.duration}ms)`);
      if (result.error) {
        console.log(`      └─ ${colors.red}${result.error}${colors.reset}`);
      }
    });

    const successRate = (passed / total * 100).toFixed(1);
    console.log('\n' + '─'.repeat(50));
    
    if (failed === 0) {
      this.log(`✨ All tests passed! Success rate: ${successRate}%`, colors.green);
    } else {
      this.log(`⚠️  Some tests failed. Success rate: ${successRate}%`, colors.yellow);
    }
  }

  // Cleanup
  cleanup(): void {
    if (this.socket) {
      this.log('\n🔌 Disconnecting WebSocket...', colors.cyan);
      this.socket.disconnect();
    }
  }
}

// Check API availability
async function checkAPI(): Promise<boolean> {
  try {
    console.log(`${colors.cyan}🔍 Checking API availability...${colors.reset}`);
    const response = await axios.get('http://localhost:3000/api/chat', {
      timeout: 5000
    });
    
    console.log(`${colors.green}✅ API is online${colors.reset}`);
    const agents = response.data.agents;
    console.log(`   Status: ${colors.green}${response.data.status}${colors.reset}`);
    console.log(`   Registered agents: ${colors.cyan}${agents.registeredAgents}${colors.reset}`);
    console.log(`   Active tasks: ${colors.yellow}${agents.activeTasksCount}${colors.reset}`);
    
    return true;
  } catch (error) {
    console.log(`${colors.red}❌ API is not available${colors.reset}`);
    return false;
  }
}

// Main execution
async function main() {
  console.clear();
  console.log(`${colors.bright}${colors.cyan}`);
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Claude Multi-Agent Chat System Test Suite  ║');
  console.log('╚══════════════════════════════════════════════╝');
  console.log(colors.reset);
  
  const tester = new MultiAgentTester();
  
  try {
    // Check if API is available
    const apiAvailable = await checkAPI();
    if (!apiAvailable) {
      throw new Error('API server is not running');
    }
    
    // Connect to WebSocket
    await tester.connectWebSocket();
    
    // Run tests
    await tester.runTests();
    
  } catch (error: any) {
    console.log(`\n${colors.red}❌ Test suite failed: ${error.message}${colors.reset}`);
    console.log(`\n${colors.yellow}📝 Troubleshooting:${colors.reset}`);
    console.log('   1. Ensure ANTHROPIC_API_KEY is set in .env.local');
    console.log('   2. Run: pnpm dev:all');
    console.log('   3. Wait for servers to fully start');
    console.log('   4. Try running this test again');
    
    process.exit(1);
  } finally {
    tester.cleanup();
    
    console.log(`\n${colors.cyan}Thank you for testing! 🎉${colors.reset}\n`);
    process.exit(0);
  }
}

// Handle interrupts gracefully
process.on('SIGINT', () => {
  console.log(`\n${colors.yellow}Test interrupted by user${colors.reset}`);
  process.exit(0);
});

// Run the test suite
main().catch(error => {
  console.error(`${colors.red}Unexpected error: ${error}${colors.reset}`);
  process.exit(1);
});

