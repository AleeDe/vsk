import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User as UserIcon, Database, Key } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCartStore } from '../../store/cartStore';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export const Chatbot: React.FC = () => {
  const { isOpen: cartIsOpen } = useCartStore();
  const [isOpen, setIsOpen] = useState(false);
  const [apiKey, setApiKey] = useState(
    import.meta.env.VITE_OPENAI_API_KEY || 
    localStorage.getItem('vsk_openai_key') || 
    ''
  );
  const [showSettings, setShowSettings] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: 'Hi! I am the VSK Travel Assistant. I can search our travel catalog and answer your questions. How can I help you today?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const saveKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('vsk_openai_key', key);
    setShowSettings(false);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    
    if (!apiKey) {
      setMessages(prev => [...prev, 
        { id: Date.now().toString(), role: 'user', content: input },
        { id: (Date.now() + 1).toString(), role: 'assistant', content: 'Please set your OpenAI API Key in the settings (🔑 icon) first, or provide a VITE_OPENAI_API_KEY in your .env file.' }
      ]);
      setInput('');
      return;
    }

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      // 1. Keyword Extraction & Database Fetching Strategy
      const keywords = userMessage.toLowerCase().split(' ').filter(w => !['tell', 'about', 'your', 'this', 'that', 'what', 'show', 'give', 'product', 'latest', 'the', 'and', 'for'].includes(w) && w.length > 2);
      let dbContext = '';
      let dbData: any[] = [];

      // If we have specific keywords, try searching
      if (keywords.length > 0) {
        // Try searching title against the first significant keyword
        const { data } = await supabase.from('catalog_listings')
          .select('title, description, price, city, type')
          .ilike('title', `%${keywords[0]}%`)
          .limit(15);
        dbData = data || [];
      }

      // Fallback: If no keywords matched or no data returned, fetch a general sample of our catalog
      // This prevents the AI from hallucinating generic "flights and rental cars" functionality.
      if (!dbData || dbData.length === 0) {
        const { data } = await supabase.from('catalog_listings')
          .select('title, description, price, city, type')
          .limit(10); // Just give it context of what we ACTUALLY sell
        dbData = data || [];
      }
      
      if (dbData && dbData.length > 0) {
        dbContext = JSON.stringify(
          dbData.map(d => ({
            Title: d.title,
            Category: d.type,
            Price: d.price,
            Location: d.city,
            Details: d.description?.substring(0, 150) + '...'
          }))
        );
      } else {
        dbContext = 'No exact matches found in the local catalog database.';
      }

      // 3. Ask OpenAI using Context
      const systemPrompt = `You are an expert travel assistant for the VSK Travel Platform. 
You MUST answer the user's question using ONLY the provided Database Context below.
If the user asks general questions like "tell me about your products" or "top products", you MUST list items directly from the Database Context.
NEVER invent or mention generic travel features (like flights, rental cars, or generic insurance) unless they physically appear in the Database Context. We ONLY sell what is in the Context.
Keep your responses concise, friendly, and format nicely using bullet points if applicable.

DATABASE CONTEXT (LIVE FROM SUPABASE):
${dbContext}`;

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            ...messages.slice(-4).map(m => ({ role: m.role, content: m.content })),
            { role: 'user', content: userMessage }
          ],
          temperature: 0.7,
          max_tokens: 400
        }),
      });

      const result = await response.json();

      if (response.ok && result.choices && result.choices[0]) {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'assistant',
          content: result.choices[0].message.content
        }]);
      } else {
        throw new Error(result.error?.message || 'Failed to get response');
      }

    } catch (error: any) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: `Error: ${error.message}. Check your API Key or network.`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`fixed bottom-6 right-6 z-[100] flex flex-col items-end transition-all duration-300 ${cartIsOpen ? 'opacity-0 pointer-events-none translate-y-10' : 'opacity-100 translate-y-0'}`}>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="bg-white border focus:outline-none focus:ring-4 focus:ring-sky-100 text-left border-slate-200 rounded-3xl shadow-[0_12px_40px_rgba(15,23,42,0.12)] flex flex-col overflow-hidden origin-bottom-right"
            style={{ width: 'min(90vw, 380px)', height: 'min(80vh, 600px)', marginBottom: '16px' }}
          >
            {/* Header */}
            <div className="bg-slate-900 border-b border-slate-800 p-4 flex flex-col shadow-sm relative z-10">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-3">
                  <div className="bg-gradient-to-br from-sky-400 to-indigo-500 p-2.5 rounded-xl shadow-lg ring-1 ring-white/20">
                    <Bot className="text-white" size={22} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-base tracking-wide">Trip Expert <span className="ml-1 text-[10px] bg-sky-500/20 text-sky-300 px-1.5 py-0.5 rounded-md border border-sky-400/20">AI</span></h3>
                    <p className="text-slate-400 text-[11px] font-medium flex items-center gap-1 mt-0.5"><Database size={10} className="text-emerald-400"/> Live Context Active</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setShowSettings(!showSettings)} className="p-2.5 text-slate-400 hover:bg-slate-800 hover:text-white rounded-xl transition-all" title="Settings">
                    <Key size={18} />
                  </button>
                  <button onClick={() => setIsOpen(false)} className="p-2.5 text-slate-400 hover:bg-slate-800 hover:text-white rounded-xl transition-all">
                    <X size={20} />
                  </button>
                </div>
              </div>
            </div>

            {/* Settings Pane */}
            <AnimatePresence>
              {showSettings && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-slate-50 border-b border-slate-200 overflow-hidden relative z-0"
                >
                  <div className="p-5 space-y-3">
                    <label className="block text-[11px] font-extrabold uppercase tracking-wide text-slate-500">OpenAI Private API Key</label>
                    <div className="relative">
                      <Key className="absolute left-3 top-3 text-slate-400" size={16} />
                      <input 
                        type="password" 
                        placeholder="sk-..." 
                        className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 focus:ring-4 focus:ring-sky-100 focus:border-sky-400 outline-none font-mono"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                      />
                    </div>
                    <button 
                      onClick={() => saveKey(apiKey)}
                      className="w-full bg-slate-900 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-slate-800 transition shadow-sm"
                    >
                      Save Key Securely
                    </button>
                    <p className="text-[10px] text-slate-500 font-medium text-center leading-tight">Key is stored locally in your browser memory via localStorage.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-6 bg-[#f8fafc] relative z-0">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3.5 relative ${msg.role === 'user' ? 'flex-row-reverse group' : 'flex-row'}`}>
                  {/* Sender Icon */}
                  <div className={`w-8 h-8 shrink-0 rounded-full flex z-10 items-center justify-center shadow-sm ${msg.role === 'user' ? 'bg-white text-slate-400 border border-slate-200 mt-1 pb-[1px]' : 'bg-gradient-to-br from-indigo-500 to-sky-500 text-white mt-1 shadow-md ring-2 ring-white pb-[1px]'}`}>
                    {msg.role === 'user' ? <UserIcon size={16} /> : <Bot size={16} className="text-white" />}
                  </div>
                  
                  {/* Bubble */}
                  <div className={`px-4 py-3.5 rounded-2xl relative max-w-[85%] text-[13.5px] leading-relaxed tracking-[0.01em] ${msg.role === 'user' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/10 rounded-tr-[4px]' : 'bg-white border border-slate-100 text-slate-700 shadow-sm rounded-tl-[4px]'}`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex gap-3.5 relative flex-row">
                  <div className="w-8 h-8 shrink-0 rounded-full mt-1 flex z-10 items-center justify-center bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-md ring-2 ring-white pb-[1px]">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="flex flex-col gap-2.5 max-w-[85%]">
                    <div className="px-4 py-3.5 rounded-2xl bg-white border border-slate-100 shadow-sm rounded-tl-[4px]">
                      <div className="flex items-center gap-1.5 pr-2 pt-1 pb-1">
                        <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-bounce" />
                      </div>
                    </div>
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 ml-2 uppercase tracking-widest">
                      <Database size={10} className="text-sky-500 animate-pulse" /> Live DB Query...
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} className="h-4" />
            </div>

            {/* Input Form */}
            <div className="p-3 bg-white z-20 overflow-hidden">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex items-center gap-2 bg-slate-50/80 p-1.5 focus-within:bg-slate-50 rounded-2xl transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] focus-within:ring-2 focus-within:ring-sky-100"
              >
                <input 
                  type="text" 
                  placeholder="Ask about prices, trips, or gear..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1 bg-transparent border-0 border-transparent focus:ring-0 focus:border-transparent text-[13px] pl-3 py-2.5 font-medium focus:outline-none outline-none text-slate-800 placeholder:text-slate-400 w-full"
                  disabled={isLoading}
                />
                <button 
                  type="submit" 
                  disabled={!input.trim() || isLoading}
                  className="w-10 h-10 shrink-0 flex items-center justify-center bg-slate-900 text-white rounded-xl hover:bg-sky-600 disabled:opacity-50 disabled:bg-slate-300 disabled:text-slate-500 transition-all cursor-pointer shadow-sm group-focus-within:bg-sky-600"
                >
                  <Send size={16} className="-ml-0.5" />
                </button>
              </form>
              <div className="mt-2 text-center">
                 <p className="text-[10px] sm:text-[9px] text-slate-400 font-semibold tracking-wider uppercase">Powered by OpenAi & Supabase</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button (HCI: Fitts's Law, massively clickable base) */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-slate-900 overflow-hidden text-white rounded-full flex items-center justify-center shadow-[0_12px_30px_rgba(15,23,42,0.2)] hover:shadow-[0_20px_40px_rgba(15,23,42,0.3)] hover:scale-[1.03] active:scale-95 transition-all outline-none focus-visible:ring-4 focus-visible:ring-sky-200 relative group"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-sky-600 via-teal-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="relative z-10 flex items-center justify-center">
          {isOpen ? <X size={26} className="stroke-[2.5]" /> : <MessageSquare size={26} className="fill-current stroke-[1.5]" />}
        </div>
      </button>

    </div>
  );
};
