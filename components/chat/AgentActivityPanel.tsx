'use client';

import React from 'react';
import { Activity, Brain, Wrench, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AgentActivity } from '@/lib/types';
import { format } from 'date-fns';

interface AgentActivityPanelProps {
  activities: AgentActivity[];
}

export default function AgentActivityPanel({ activities }: AgentActivityPanelProps) {
  const getActivityIcon = (type: AgentActivity['type']) => {
    switch (type) {
      case 'thinking':
        return <Brain className="h-4 w-4" />;
      case 'tool_call':
        return <Wrench className="h-4 w-4" />;
      case 'response':
        return <CheckCircle className="h-4 w-4" />;
      case 'task_delegation':
        return <Activity className="h-4 w-4" />;
      case 'error':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type: AgentActivity['type']) => {
    switch (type) {
      case 'thinking':
        return 'text-blue-500';
      case 'tool_call':
        return 'text-purple-500';
      case 'response':
        return 'text-green-500';
      case 'task_delegation':
        return 'text-orange-500';
      case 'error':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const getActivityBadgeVariant = (type: AgentActivity['type']): "default" | "secondary" | "destructive" | "outline" => {
    switch (type) {
      case 'error':
        return 'destructive';
      case 'response':
        return 'default';
      default:
        return 'secondary';
    }
  };

  if (activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <Activity className="h-8 w-8 mb-2" />
        <p>No agent activity yet</p>
        <p className="text-sm mt-1">Activities will appear here when agents start working</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((activity, index) => (
        <Card key={activity.id} className="border-l-4" style={{
          borderLeftColor: `var(--${getActivityColor(activity.type).replace('text-', '').replace('-500', '')})`,
        }}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={getActivityColor(activity.type)}>
                  {getActivityIcon(activity.type)}
                </div>
                <span className="font-medium">{activity.agentName}</span>
                <Badge variant={getActivityBadgeVariant(activity.type)} className="text-xs">
                  {activity.type.replace('_', ' ')}
                </Badge>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {format(activity.timestamp, 'HH:mm:ss')}
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground mb-2">
              {activity.description}
            </p>
            
            {activity.details && (
              <div className="bg-muted/50 rounded-md p-2 mt-2">
                <pre className="text-xs overflow-x-auto">
                  {typeof activity.details === 'object' 
                    ? JSON.stringify(activity.details, null, 2)
                    : activity.details
                  }
                </pre>
              </div>
            )}
            
            {activity.duration && (
              <div className="mt-2 text-xs text-muted-foreground">
                Duration: {activity.duration}ms
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
