import React from 'react';
import { Plus, ArrowUp } from 'lucide-react';

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  onSubmit: (e: React.FormEvent | React.MouseEvent | React.KeyboardEvent) => void;
  containerClassName?: string;
  plusBtnId?: string;
  inputId?: string;
  sendBtnId?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  input,
  setInput,
  onSubmit,
  containerClassName,
  plusBtnId,
  inputId,
  sendBtnId,
}) => {
  return (
    <div className={containerClassName}>
      <div className="w-full max-w-2xl bg-white border border-border rounded-3xl p-2 flex items-end shadow-xl hover:shadow-2xl transition-shadow pointer-events-auto">
        <button
          id={plusBtnId}
          className="p-3 text-black hover:bg-gray-50 bg-white border border-black rounded-full shrink-0 ml-1 mb-1 transition-colors"
        >
          <Plus size={20} />
        </button>

        <form onSubmit={onSubmit} className="flex-1 mx-3 flex items-end">
          <textarea
            id={inputId}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Request changes, add new features, ask for anything"
            className="w-full max-h-32 bg-transparent border-none focus:outline-none resize-none py-3 text-gray-900 placeholder-gray-400"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSubmit(e);
              }
            }}
          />
        </form>

        <button
          id={sendBtnId}
          onClick={onSubmit}
          className="p-3 bg-primary text-white rounded-full shrink-0 mr-1 mb-1 hover:bg-blue-700 transition-colors shadow-md"
        >
          <ArrowUp size={20} />
        </button>
      </div>
    </div>
  );
};
