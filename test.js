#!/usr/bin/env node

/**
 * Test script for Claude Multi-Agent Chat System
 * This script tests various agent capabilities and tool calls
 */

const axios = require('axios');
const io = require('socket.io-client');

const API_URL = 'http://localhost:3000/api/chat';
const WS_URL = 'http://localhost:3001';

class MultiAgentTester {
  constructor() {
    this.socket = null;
    this.sessionId = `test-session-${Date.now()}`;
  }

  // Connect to WebSocket server
  async connectWebSocket() {
    return new Promise((resolve, reject) => {
      console.log('🔌 Connecting to WebSocket server...');
      
      this.socket = io(WS_URL, {
        query: { sessionId: this.sessionId }
      });

      this.socket.on('connect', () => {
        console.log('✅ WebSocket connected');
        this.setupEventListeners();
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        console.error('❌ WebSocket connection failed:', error.message);
        reject(error);
      });

      // Timeout after 5 seconds
      setTimeout(() => {
        if (!this.socket.connected) {
          reject(new Error('WebSocket connection timeout'));
        }
      }, 5000);
    });
  }

  // Setup WebSocket event listeners
  setupEventListeners() {
    this.socket.on('agent_thinking', (data) => {
      console.log('🤔 Agent Thinking:', data.agentName, '-', data.thoughts[0]);
    });

    this.socket.on('tool_calling', (data) => {
      console.log('🔧 Tool Call:', data.toolName, '-', data.status);
    });

    this.socket.on('agent_response', (data) => {
      console.log('💬 Agent Response:', data.agentName || 'System');
    });

    this.socket.on('error', (data) => {
      console.error('❌ Error:', data.error || data.message);
    });
  }

  // Test a specific agent task
  async testTask(description, taskName) {
    console.log(`\n📋 Testing: ${taskName}`);
    console.log('━'.repeat(50));
    
    try {
      const response = await axios.post(API_URL, {
        message: description,
        sessionId: this.sessionId
      });

      if (response.data.success) {
        console.log('✅ Task completed successfully');
        
        // Display summary
        const result = response.data.response;
        console.log(`   Agent: ${result.agentName}`);
        console.log(`   Duration: ${result.duration}ms`);
        console.log(`   Tools used: ${result.toolCalls?.length || 0}`);
        
        if (result.result?.summary) {
          console.log(`   Summary: ${result.result.summary.substring(0, 100)}...`);
        }
      } else {
        console.log('❌ Task failed:', response.data.error);
      }
    } catch (error) {
      console.error('❌ Test failed:', error.message);
    }

    // Wait a bit between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Run all tests
  async runTests() {
    console.log('🚀 Starting Claude Multi-Agent Chat System Tests');
    console.log('═'.repeat(50));

    // Test 1: Code Generation
    await this.testTask(
      'Write a simple Python function to calculate factorial',
      'Code Generation'
    );

    // Test 2: Web Research
    await this.testTask(
      'Research the latest trends in artificial intelligence',
      'Web Research'
    );

    // Test 3: Data Analysis
    await this.testTask(
      'Analyze this data set: [10, 20, 30, 40, 50] and provide insights',
      'Data Analysis'
    );

    // Test 4: File Operations
    await this.testTask(
      'Create a file called test.txt with "Hello World" content',
      'File Operations'
    );

    // Test 5: System Check
    await this.testTask(
      'Check system status and available resources',
      'System Monitoring'
    );

    // Test 6: Complex Multi-Agent Task
    await this.testTask(
      'Create a web scraper that collects news headlines, analyzes sentiment, and saves results to a file',
      'Complex Multi-Agent Collaboration'
    );
  }

  // Cleanup
  cleanup() {
    if (this.socket) {
      console.log('\n🔌 Disconnecting WebSocket...');
      this.socket.disconnect();
    }
  }
}

// Main execution
async function main() {
  const tester = new MultiAgentTester();
  
  try {
    // First check if API is available
    console.log('🔍 Checking API availability...');
    const status = await axios.get('http://localhost:3000/api/chat');
    console.log('✅ API is online:', status.data.status);
    console.log(`   Registered agents: ${status.data.agents.registeredAgents}`);
    
    // Connect to WebSocket
    await tester.connectWebSocket();
    
    // Run tests
    await tester.runTests();
    
    console.log('\n═'.repeat(50));
    console.log('✅ All tests completed!');
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message);
    console.log('\n📝 Make sure to:');
    console.log('   1. Set ANTHROPIC_API_KEY in .env.local');
    console.log('   2. Run: pnpm dev:all');
    console.log('   3. Wait for servers to start');
    console.log('   4. Run this test again');
  } finally {
    tester.cleanup();
    process.exit(0);
  }
}

// Run the test suite
main();

