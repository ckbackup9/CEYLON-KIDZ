
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { chatWithThinking } from '../services/geminiService';

const ThinkingAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Welcome to the Ceylon Kidz Finance Hub! I'm your AI advisor. I use advanced deep thinking to help manage our cash flow and vendor relationships. What's on your mind?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const response = await chatWithThinking(history, input);
      setMessages(prev => [...prev, { role: 'model', text: response || 'Sorry, I encountered an issue.' }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: "Error: " + (err as Error).message }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-[#00B4D8] rounded-3xl shadow-2xl flex items-center justify-center text-white hover:bg-[#0096C7] transition-all transform hover:rotate-6 hover:scale-110 z-50 group"
      >
        {isOpen ? (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        ) : (
          <div className="relative">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500 border border-white"></span>
            </span>
          </div>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-28 right-8 w-[400px] h-[550px] bg-white rounded-[2.5rem] shadow-2xl flex flex-col border border-gray-100 z-50 animate-in slide-in-from-bottom-10 fade-in duration-500">
          <div className="bg-gradient-to-br from-[#00B4D8] to-[#0096C7] p-6 rounded-t-[2.5rem] flex items-center space-x-4">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <div>
              <h3 className="text-white font-black text-lg tracking-tight leading-none">AI Business Partner</h3>
              <p className="text-cyan-100 text-[10px] uppercase tracking-[0.2em] font-black mt-1">Thinking Mode: Active</p>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-3xl text-sm font-bold leading-relaxed ${m.role === 'user' ? 'bg-[#FF4081] text-white rounded-br-none shadow-lg' : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none shadow-sm'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 p-4 rounded-3xl rounded-bl-none shadow-sm flex flex-col space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-cyan-500 font-black uppercase tracking-widest animate-pulse">Deep Thought in Progress</span>
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce delay-100"></div>
                      <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                  <div className="h-2 w-32 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-200 animate-shimmer"></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-100 bg-white rounded-b-[2.5rem]">
            <div className="flex space-x-3 bg-gray-50 p-2 rounded-2xl border border-gray-100">
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSend()}
                placeholder="Ask your business partner..."
                className="flex-1 bg-transparent px-3 py-2 text-sm font-bold text-gray-700 outline-none placeholder:text-gray-300"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading}
                className="bg-[#00B4D8] text-white p-2.5 rounded-xl hover:bg-[#0096C7] transition-all disabled:opacity-50 shadow-md active:scale-95"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite linear;
        }
      `}</style>
    </>
  );
};

export default ThinkingAssistant;
