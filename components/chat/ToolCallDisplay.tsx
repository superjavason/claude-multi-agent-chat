'use client';

import React from 'react';
import { Wrench, CheckCircle, XCircle, Loader2, Clock, Code } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ToolCall } from '@/lib/types';
import { format } from 'date-fns';

interface ToolCallDisplayProps {
  toolCalls: ToolCall[];
}

export default function ToolCallDisplay({ toolCalls }: ToolCallDisplayProps) {
  const getStatusIcon = (status: ToolCall['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'executing':
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-gray-500" />;
      default:
        return <Wrench className="h-4 w-4" />;
    }
  };

  const getStatusBadgeVariant = (status: ToolCall['status']): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'failed':
        return 'destructive';
      case 'executing':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getToolIcon = (toolName: string) => {
    const iconMap: Record<string, JSX.Element> = {
      'bash': <Code className="h-4 w-4" />,
      'code_execution': <Code className="h-4 w-4" />,
      'web_search': <Wrench className="h-4 w-4" />,
      'web_fetch': <Wrench className="h-4 w-4" />,
      'file': <Wrench className="h-4 w-4" />,
      'memory': <Wrench className="h-4 w-4" />,
    };
    
    return iconMap[toolName.toLowerCase()] || <Wrench className="h-4 w-4" />;
  };

  if (toolCalls.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <Wrench className="h-8 w-8 mb-2" />
        <p>No tool calls yet</p>
        <p className="text-sm mt-1">Tool executions will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {toolCalls.map((toolCall) => (
        <Card key={toolCall.id}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                {getToolIcon(toolCall.toolName)}
                {toolCall.toolName}
              </CardTitle>
              <div className="flex items-center gap-2">
                {getStatusIcon(toolCall.status)}
                <Badge variant={getStatusBadgeVariant(toolCall.status)}>
                  {toolCall.status}
                </Badge>
                {toolCall.duration && (
                  <Badge variant="outline" className="text-xs">
                    {toolCall.duration}ms
                  </Badge>
                )}
              </div>
            </div>
            <div className="text-xs text-muted-foreground">
              {format(toolCall.timestamp, 'HH:mm:ss.SSS')}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Parameters */}
            {toolCall.parameters && Object.keys(toolCall.parameters).length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1">Parameters:</p>
                <div className="bg-muted/50 rounded-md p-2">
                  <pre className="text-xs overflow-x-auto">
                    {JSON.stringify(toolCall.parameters, null, 2)}
                  </pre>
                </div>
              </div>
            )}
            
            {/* Result */}
            {toolCall.result && (
              <div>
                <p className="text-sm font-medium mb-1">Result:</p>
                <div className={`rounded-md p-2 ${
                  toolCall.result.success ? 'bg-green-50 dark:bg-green-950/20' : 'bg-red-50 dark:bg-red-950/20'
                }`}>
                  <pre className="text-xs overflow-x-auto">
                    {typeof toolCall.result.data === 'object'
                      ? JSON.stringify(toolCall.result.data, null, 2)
                      : toolCall.result.data
                    }
                  </pre>
                  {toolCall.result.metadata && (
                    <div className="mt-2 pt-2 border-t">
                      <p className="text-xs text-muted-foreground">
                        Metadata: {JSON.stringify(toolCall.result.metadata)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Error */}
            {toolCall.error && (
              <div>
                <p className="text-sm font-medium mb-1 text-red-500">Error:</p>
                <div className="bg-red-50 dark:bg-red-950/20 rounded-md p-2">
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {toolCall.error}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
