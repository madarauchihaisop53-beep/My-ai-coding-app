import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { LandingCanvas } from './components/LandingCanvas';
import { ChatLayout } from './components/ChatLayout';
import { ChatInput } from './components/ChatInput';
import { type Message } from './components/ChatFeed';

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
              <ChatInput
                input={input}
                setInput={setInput}
                onSubmit={handleInitialSend}
                containerClassName="absolute bottom-4 md:bottom-8 left-0 right-0 flex justify-center px-4 md:px-0"
                plusBtnId="plus-btn-landing"
                inputId="landing-input"
                sendBtnId="send-btn-landing"
              />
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