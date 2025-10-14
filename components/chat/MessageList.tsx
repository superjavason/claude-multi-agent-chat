'use client';

import React from 'react';
import { Bot, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Message } from '@/lib/types';
import { format } from 'date-fns';

interface MessageListProps {
  messages: Message[];
}

export default function MessageList({ messages }: MessageListProps) {
  return (
    <div className="space-y-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex gap-3 ${
            message.role === 'user' ? 'justify-end' : 'justify-start'
          }`}
        >
          {message.role === 'assistant' && (
            <Avatar className="h-8 w-8">
              <AvatarFallback>
                <Bot className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
          )}
          
          <div
            className={`flex flex-col max-w-[70%] ${
              message.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            {message.agentName && (
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="text-xs">
                  {message.agentName}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {format(message.timestamp, 'HH:mm:ss')}
                </span>
              </div>
            )}
            
            <div
              className={`rounded-lg px-4 py-2 ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              }`}
            >
              <p className="whitespace-pre-wrap break-words">
                {message.content}
              </p>
            </div>
            
            {!message.agentName && (
              <span className="text-xs text-muted-foreground mt-1">
                {format(message.timestamp, 'HH:mm:ss')}
              </span>
            )}
          </div>
          
          {message.role === 'user' && (
            <Avatar className="h-8 w-8">
              <AvatarFallback>
                <User className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
          )}
        </div>
      ))}
    </div>
  );
}
