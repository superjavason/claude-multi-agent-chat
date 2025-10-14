'use client';

import React from 'react';
import { Brain, TrendingUp, Target, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ThoughtProcess } from '@/lib/types';
import { format } from 'date-fns';

interface ThoughtProcessDisplayProps {
  processes: ThoughtProcess[];
}

export default function ThoughtProcessDisplay({ processes }: ThoughtProcessDisplayProps) {
  const getConfidenceBadgeVariant = (confidence: number): "default" | "secondary" | "destructive" => {
    if (confidence >= 0.8) return 'default';
    if (confidence >= 0.5) return 'secondary';
    return 'destructive';
  };

  const getConfidenceLabel = (confidence: number): string => {
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.5) return 'Medium';
    return 'Low';
  };

  if (processes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <Brain className="h-8 w-8 mb-2" />
        <p>No thinking processes recorded</p>
        <p className="text-sm mt-1">Agent thought processes will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {processes.map((process, index) => (
        <Card key={`${process.agentId}-${index}`}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Brain className="h-4 w-4" />
                {process.agentName}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={getConfidenceBadgeVariant(process.confidence)}>
                  {getConfidenceLabel(process.confidence)} ({(process.confidence * 100).toFixed(0)}%)
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {format(process.timestamp, 'HH:mm:ss')}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Thoughts */}
            {process.thoughts.length > 0 && (
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-sm font-medium text-muted-foreground">
                  <Lightbulb className="h-3 w-3" />
                  Thoughts
                </div>
                <ul className="list-disc list-inside space-y-1">
                  {process.thoughts.map((thought, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground">
                      {thought}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Reasoning */}
            {process.reasoning && (
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-sm font-medium text-muted-foreground">
                  <TrendingUp className="h-3 w-3" />
                  Reasoning
                </div>
                <p className="text-sm text-muted-foreground bg-muted/50 rounded-md p-2">
                  {process.reasoning}
                </p>
              </div>
            )}
            
            {/* Decision */}
            {process.decision && (
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-sm font-medium text-muted-foreground">
                  <Target className="h-3 w-3" />
                  Decision
                </div>
                <p className="text-sm font-medium bg-primary/10 text-primary rounded-md p-2">
                  {process.decision}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
