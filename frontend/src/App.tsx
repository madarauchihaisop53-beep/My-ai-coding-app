import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { LandingCanvas } from './components/LandingCanvas';
import { ChatLayout } from './components/ChatLayout';
import { type Message } from './components/ChatFeed';
import { Plus, ArrowUp } from 'lucide-react';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isChatActive, setIsChatActive] = useState(false);
  const [activeView, setActiveView] = useState<'chat' | 'code'>('chat');
  const [input, setInput] = useState('');

  const [messages, setMessages] = useState<Message[]>([]);
  const [code, setCode] = useState<string>('');
  const wsRef = useRef<WebSocket | null>(null);

  const toggleSidebar = () => {
    if (isChatActive) {
      setIsChatActive(false);
      setIsSidebarOpen(true);
    } else {
      setIsSidebarOpen(!isSidebarOpen);
    }
  };

  useEffect(() => {
    // Initialize WebSocket connection when the component mounts
    wsRef.current = new WebSocket('ws://localhost:8000/api/chat');

    wsRef.current.onopen = () => {
      console.log('WebSocket connection established');
    };

    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'log') {
        // You could aggregate logs, but for simplicity we'll just log them to console
        // or append to the last message's telemetry if you prefer
        console.log("Backend log:", data.content);
      } else if (data.type === 'telemetry') {
        // Update the last assistant message with telemetry data
        setMessages(prev => {
           const newMessages = [...prev];
           if (newMessages.length > 0) {
             const lastMsg = newMessages[newMessages.length - 1];
             if (lastMsg.role === 'assistant') {
               lastMsg.telemetry = { time: data.time, logs: data.logs };
             }
           }
           return newMessages;
        });
      } else if (data.type === 'result') {
         setMessages(prev => {
           const newMessages = [...prev];
           if (newMessages.length > 0) {
             const lastMsg = newMessages[newMessages.length - 1];
             if (lastMsg.role === 'assistant') {
               lastMsg.content = data.content;
             }
           }
           return newMessages;
        });
        if (data.code) {
          setCode(data.code);
        }
      } else if (data.type === 'error') {
         setMessages(prev => {
           const newMessages = [...prev];
           if (newMessages.length > 0) {
             const lastMsg = newMessages[newMessages.length - 1];
             if (lastMsg.role === 'assistant') {
               lastMsg.content = `Error: ${data.content}`;
             }
           }
           return newMessages;
        });
      }
    };

    wsRef.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    wsRef.current.onclose = () => {
      console.log('WebSocket connection closed');
    };

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const handleInitialSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      handleSendMessage(input.trim());
      setInput('');
      setIsChatActive(true);
      setIsSidebarOpen(false);
    }
  };

  const handleSendMessage = (content: string) => {
    const newUserMsg: Message = { id: Date.now().toString(), role: 'user', content };
    setMessages(prev => [...prev, newUserMsg]);

    // Create a placeholder for the assistant's response
    const newAiMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '...', // Temporary loading state
    };
    setMessages(prev => [...prev, newAiMsg]);

    // Send the prompt via WebSocket
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ prompt: content }));
    } else {
      console.error('WebSocket is not connected');
       // Handle case where WS isn't ready
       setMessages(prev => {
         const newMessages = [...prev];
         const lastMsg = newMessages[newMessages.length - 1];
         lastMsg.content = "Error: Could not connect to backend.";
         return newMessages;
       });
    }
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans relative">
      {/* Mobile Overlay */}
      {isSidebarOpen && !isChatActive && (
        <div
          className="md:hidden fixed inset-0 bg-black/20 z-10 transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className="hidden md:block">
        <Sidebar isOpen={isSidebarOpen && !isChatActive} />
      </div>

      <div className="md:hidden">
        <Sidebar isOpen={isSidebarOpen} />
      </div>

      <div className="flex-1 flex flex-col relative w-full h-full md:pl-0">
        <Header
          isChatActive={isChatActive}
          onMenuClick={toggleSidebar}
          activeView={activeView}
        />

        <main className="flex-1 w-full h-full pt-16 flex flex-col relative">
          {!isChatActive ? (
            <>
              <LandingCanvas />
              <div className="absolute bottom-4 md:bottom-8 left-0 right-0 flex justify-center px-4 md:px-0">
                <div className="w-full max-w-2xl bg-white border border-border rounded-3xl p-2 flex items-end shadow-xl hover:shadow-2xl transition-shadow pointer-events-auto">
                  <button className="p-3 text-black hover:bg-gray-50 bg-white border border-black rounded-full shrink-0 ml-1 mb-1 transition-colors" id="plus-btn-landing">
                    <Plus size={20} />
                  </button>
                  <form onSubmit={handleInitialSend} className="flex-1 mx-3 flex items-end">
                    <textarea
                      id="landing-input"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Request changes, add new features, ask for anything"
                      className="w-full max-h-32 bg-transparent border-none focus:outline-none resize-none py-3 text-gray-900 placeholder-gray-400"
                      rows={1}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleInitialSend(e);
                        }
                      }}
                    />
                  </form>
                  <button
                    id="send-btn-landing"
                    onClick={handleInitialSend}
                    className="p-3 bg-primary text-white rounded-full shrink-0 mr-1 mb-1 hover:bg-blue-700 transition-colors shadow-md"
                  >
                    <ArrowUp size={20} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <ChatLayout
              messages={messages}
              code={code}
              onSendMessage={handleSendMessage}
              onViewChange={setActiveView}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;