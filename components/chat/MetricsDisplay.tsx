'use client';

import React from 'react';
import { BarChart, Activity, Clock, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AgentActivity, ToolCall, Message } from '@/lib/types';

interface MetricsDisplayProps {
  agentActivities: AgentActivity[];
  toolCalls: ToolCall[];
  messages: Message[];
}

export default function MetricsDisplay({ 
  agentActivities, 
  toolCalls, 
  messages 
}: MetricsDisplayProps) {
  
  // Calculate metrics
  const calculateMetrics = () => {
    const totalActivities = agentActivities.length;
    const uniqueAgents = new Set(agentActivities.map(a => a.agentId)).size;
    const successfulTools = toolCalls.filter(t => t.status === 'completed').length;
    const failedTools = toolCalls.filter(t => t.status === 'failed').length;
    const totalTools = toolCalls.length;
    const successRate = totalTools > 0 ? (successfulTools / totalTools * 100).toFixed(1) : '0';
    
    const averageToolDuration = toolCalls
      .filter(t => t.duration)
      .reduce((sum, t) => sum + (t.duration || 0), 0) / 
      (toolCalls.filter(t => t.duration).length || 1);
    
    const userMessages = messages.filter(m => m.role === 'user').length;
    const assistantMessages = messages.filter(m => m.role === 'assistant').length;
    
    // Agent activity breakdown
    const activityBreakdown = agentActivities.reduce((acc, activity) => {
      acc[activity.type] = (acc[activity.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    // Tool usage breakdown
    const toolBreakdown = toolCalls.reduce((acc, call) => {
      acc[call.toolName] = (acc[call.toolName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      totalActivities,
      uniqueAgents,
      successfulTools,
      failedTools,
      totalTools,
      successRate,
      averageToolDuration,
      userMessages,
      assistantMessages,
      activityBreakdown,
      toolBreakdown,
    };
  };
  
  const metrics = calculateMetrics();
  
  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Total Activities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{metrics.totalActivities}</p>
            <p className="text-xs text-muted-foreground">
              {metrics.uniqueAgents} unique agents
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart className="h-4 w-4" />
              Tool Success Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{metrics.successRate}%</p>
            <p className="text-xs text-muted-foreground">
              {metrics.successfulTools}/{metrics.totalTools} successful
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Avg Tool Duration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {metrics.averageToolDuration.toFixed(0)}ms
            </p>
            <p className="text-xs text-muted-foreground">
              {metrics.totalTools} total calls
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Messages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {metrics.userMessages + metrics.assistantMessages}
            </p>
            <p className="text-xs text-muted-foreground">
              {metrics.userMessages} user, {metrics.assistantMessages} assistant
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Activity Breakdown */}
      {Object.keys(metrics.activityBreakdown).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Activity Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(metrics.activityBreakdown).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm capitalize">{type.replace('_', ' ')}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary rounded-full h-2"
                        style={{ 
                          width: `${(count / metrics.totalActivities) * 100}%` 
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Tool Usage Breakdown */}
      {Object.keys(metrics.toolBreakdown).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Tool Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(metrics.toolBreakdown).map(([tool, count]) => (
                <div key={tool} className="flex items-center justify-between">
                  <span className="text-sm">{tool}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-muted rounded-full h-2">
                      <div 
                        className="bg-purple-500 rounded-full h-2"
                        style={{ 
                          width: `${(count / metrics.totalTools) * 100}%` 
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Tool Execution Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-around">
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
              <p className="text-2xl font-bold">{metrics.successfulTools}</p>
              <p className="text-xs text-muted-foreground">Successful</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <XCircle className="h-6 w-6 text-red-500" />
              </div>
              <p className="text-2xl font-bold">{metrics.failedTools}</p>
              <p className="text-xs text-muted-foreground">Failed</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Clock className="h-6 w-6 text-blue-500" />
              </div>
              <p className="text-2xl font-bold">
                {toolCalls.filter(t => t.status === 'executing' || t.status === 'pending').length}
              </p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
