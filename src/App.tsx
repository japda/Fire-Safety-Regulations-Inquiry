import React, { useState, useRef, useEffect } from 'react';
import { Search, Info, BookOpen, ShieldAlert, FileText, Send, Loader2, MessageSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { queryLaw } from './services/geminiService';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

const SUGGESTED_QUERIES = [
  "甲類場所包含哪些？",
  "滅火器設置規定為何？",
  "室內消防栓的配管規定",
  "火警自動警報設備設置標準",
  "避難器具的種類有哪些？",
  "緊急照明設備的亮度要求",
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: '您好！我是消防法規查詢小幫手。您可以問我關於「各類場所消防安全設備設置標準」的任何問題，例如：「滅火器設置規定為何？」或「甲類場所包含哪些？」',
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await queryLaw(text);
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText,
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '抱歉，系統發生錯誤，請稍後再試。',
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col shadow-sm z-10 hidden md:flex">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-sm">
              <ShieldAlert size={24} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight text-slate-800">消防法規查詢</h1>
              <p className="text-xs text-slate-500 font-medium tracking-wide">各類場所消防安全設備設置標準</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-6">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">常見查詢</h2>
            <div className="space-y-1">
              {SUGGESTED_QUERIES.map((query, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(query)}
                  disabled={isLoading}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-red-600 transition-colors flex items-center gap-2 group disabled:opacity-50"
                >
                  <Search size={14} className="text-slate-400 group-hover:text-red-500" />
                  {query}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">法規資訊</h2>
            <a 
              href="https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0120029" 
              target="_blank" 
              rel="noreferrer"
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors flex items-center gap-2 group"
            >
              <FileText size={14} className="text-slate-400 group-hover:text-blue-500" />
              全國法規資料庫原文
            </a>
          </div>
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-start gap-2 text-xs text-slate-500">
            <Info size={14} className="mt-0.5 shrink-0" />
            <p>本系統使用 AI 輔助查詢，回答僅供參考，實際規範請以最新法規條文為準。</p>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-50/50 relative">
        {/* Mobile Header */}
        <div className="md:hidden p-4 bg-white border-b border-slate-200 flex items-center gap-3 shadow-sm sticky top-0 z-20">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white">
            <ShieldAlert size={18} />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight text-slate-800">消防法規查詢</h1>
            <p className="text-[10px] text-slate-500 font-medium">各類場所消防安全設備設置標準</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                  msg.role === 'user' ? 'bg-slate-800 text-white' : 'bg-red-600 text-white'
                }`}>
                  {msg.role === 'user' ? <Search size={16} /> : <BookOpen size={16} />}
                </div>
                <div className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-5 py-4 shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-slate-800 text-white rounded-tr-sm' 
                    : 'bg-white border border-slate-100 text-slate-700 rounded-tl-sm'
                }`}>
                  {msg.role === 'user' ? (
                    <p className="text-[15px] leading-relaxed">{msg.content}</p>
                  ) : (
                    <div className="prose prose-sm md:prose-base prose-slate max-w-none prose-p:leading-relaxed prose-headings:font-semibold prose-a:text-blue-600 hover:prose-a:text-blue-500">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <BookOpen size={16} />
                </div>
                <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm flex items-center gap-3">
                  <Loader2 size={18} className="animate-spin text-red-500" />
                  <span className="text-sm text-slate-500 font-medium">正在查閱法規資料庫...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 bg-white border-t border-slate-200">
          <div className="max-w-3xl mx-auto relative">
            <div className="relative flex items-end gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-2 focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-500 transition-all shadow-sm">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(input);
                  }
                }}
                placeholder="輸入您想查詢的消防法規問題... (例如：室內消防栓的水源容量規定)"
                className="w-full max-h-32 min-h-[44px] bg-transparent border-none focus:ring-0 resize-none py-2.5 px-3 text-[15px] text-slate-700 placeholder:text-slate-400"
                rows={1}
                disabled={isLoading}
              />
              <button
                onClick={() => handleSend(input)}
                disabled={!input.trim() || isLoading}
                className="w-10 h-10 shrink-0 rounded-xl bg-red-600 text-white flex items-center justify-center hover:bg-red-700 disabled:opacity-50 disabled:hover:bg-red-600 transition-colors shadow-sm mb-0.5"
              >
                <Send size={18} className="ml-0.5" />
              </button>
            </div>
            <div className="text-center mt-3">
              <p className="text-[11px] text-slate-400 font-medium tracking-wide">
                AI 查詢結果僅供參考，不具法律效力
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
