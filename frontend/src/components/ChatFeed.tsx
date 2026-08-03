import React, { useState } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import DOMPurify from 'dompurify';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  telemetry?: {
    time: string;
    logs: string;
  };
}

interface ChatFeedProps {
  messages: Message[];
}

export const ChatFeed: React.FC<ChatFeedProps> = ({ messages }) => {
  const [expandedLogs, setExpandedLogs] = useState<Record<string, boolean>>({});

  const toggleLog = (id: string) => {
    setExpandedLogs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="w-full h-full overflow-y-auto pb-32 px-4 pt-20 bg-background">
      <div className="max-w-3xl mx-auto space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={clsx("flex flex-col w-full", msg.role === 'user' ? "items-end" : "items-start")}>

            {msg.role === 'user' && (
              <div className="bg-chatbg text-gray-900 px-5 py-3 rounded-2xl max-w-[85%] shadow-sm">
                {msg.content}
              </div>
            )}

            {msg.role === 'assistant' && (
              <div className="w-full">
                {msg.telemetry && (
                  <div className="mb-4">
                    <button
                      onClick={() => toggleLog(msg.id)}
                      className="flex items-center space-x-2 text-black bg-white border border-black rounded-md hover:bg-gray-50 transition-colors px-3 py-1.5 font-mono text-sm"
                    >
                      {expandedLogs[msg.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <span>Worked for {msg.telemetry.time}</span>
                    </button>

                    {expandedLogs[msg.id] && (
                      <div className="mt-2 bg-gray-900 text-gray-300 p-3 rounded-md font-mono text-xs overflow-x-auto">
                        <pre>{msg.telemetry.logs}</pre>
                      </div>
                    )}
                  </div>
                )}

                <div className="bg-white border border-border rounded-xl p-6 shadow-sm w-full">
                  <div className="prose prose-sm max-w-none text-gray-800">
                    {/* Render content as markdown/html conceptually */}
                    <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(msg.content) }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
