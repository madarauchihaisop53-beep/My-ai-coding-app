import React, { useRef, useState } from 'react';
import { Plus, ArrowUp } from 'lucide-react';
import { ChatFeed, type Message } from './ChatFeed';
import { CodeView } from './CodeView';

interface ChatLayoutProps {
  messages: Message[];
  code: string;
  onSendMessage: (msg: string) => void;
  onViewChange: (view: 'chat' | 'code') => void;
}

export const ChatLayout: React.FC<ChatLayoutProps> = ({ messages, code, onSendMessage, onViewChange }) => {
  const [input, setInput] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, clientWidth } = scrollContainerRef.current;

    if (scrollLeft > clientWidth * 0.5) {
      onViewChange('code');
    } else {
      onViewChange('chat');
    }
  };

  return (
    <div className="flex-1 w-full h-full relative overflow-hidden flex flex-col">
      <div
        ref={scrollContainerRef}
        className="flex-1 w-full h-full overflow-x-auto overflow-y-hidden snap-x snap-mandatory flex no-scrollbar"
        onScroll={handleScroll}
      >
        <div className="w-full h-full shrink-0 snap-start">
          <ChatFeed messages={messages} />
        </div>
        <div className="w-full h-full shrink-0 snap-start">
          <CodeView code={code} />
        </div>
      </div>

      <div className="absolute bottom-4 md:bottom-8 left-0 right-0 flex justify-center px-4 md:px-0 pointer-events-none">
        <div className="w-full max-w-2xl bg-white border border-border rounded-3xl p-2 flex items-end shadow-xl hover:shadow-2xl transition-shadow pointer-events-auto">

          <button className="p-3 text-black hover:bg-gray-50 bg-white border border-black rounded-full shrink-0 ml-1 mb-1 transition-colors">
            <Plus size={20} />
          </button>

          <form onSubmit={handleSubmit} className="flex-1 mx-3 flex items-end">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Request changes, add new features, ask for anything"
              className="w-full max-h-32 bg-transparent border-none focus:outline-none resize-none py-3 text-gray-900 placeholder-gray-400"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
          </form>

          <button
            onClick={handleSubmit}
            className="p-3 bg-primary text-white rounded-full shrink-0 mr-1 mb-1 hover:bg-blue-700 transition-colors shadow-md"
          >
            <ArrowUp size={20} />
          </button>

        </div>
      </div>
    </div>
  );
};
