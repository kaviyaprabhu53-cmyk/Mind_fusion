import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, RefreshCcw, Sparkles, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { getChatResponse } from "../lib/gemini";
import { cn } from "../lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

interface ChatbotProps {
  userContext: string;
}

export default function Chatbot({ userContext }: ChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I'm your Mind & Motion assistant. How are you feeling today? I'm here to provide emotional support, recovery advice, or just to chat.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: input,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await getChatResponse(input, userContext);
      const assistantMessage: Message = {
        role: "assistant",
        content: response,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error("Error getting chat response:", err);
      const errorMessage: Message = {
        role: "assistant",
        content: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[700px] bg-white rounded-3xl border border-gray-200 shadow-2xl overflow-hidden">
      <div className="p-6 bg-sage-600 text-white flex items-center justify-between shadow-lg z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/30">
            <Bot size={28} />
          </div>
          <div>
            <h2 className="text-xl font-bold">Mind & Motion Assistant</h2>
            <div className="flex items-center gap-2 text-xs font-medium text-sage-100">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              AI Powered Support
            </div>
          </div>
        </div>
        <button
          onClick={() => setMessages([messages[0]])}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          title="Reset Chat"
        >
          <RefreshCcw size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex gap-4 max-w-[85%]",
                msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
                msg.role === "user" ? "bg-terracotta-600 text-white" : "bg-white text-sage-600 border border-gray-200"
              )}>
                {msg.role === "user" ? <User size={20} /> : <Sparkles size={20} />}
              </div>
              <div className={cn(
                "p-4 rounded-3xl text-sm leading-relaxed shadow-sm",
                msg.role === "user" 
                  ? "bg-terracotta-600 text-white rounded-tr-none" 
                  : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
              )}>
                <div className="prose prose-sm max-w-none prose-p:leading-relaxed prose-headings:text-sage-900">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                <div className={cn(
                  "text-[10px] mt-2 font-bold uppercase tracking-widest opacity-40",
                  msg.role === "user" ? "text-right" : "text-left"
                )}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-4 mr-auto max-w-[85%]"
          >
            <div className="w-10 h-10 rounded-2xl bg-white text-sage-600 border border-gray-200 flex items-center justify-center shrink-0 shadow-sm">
              <Bot size={20} className="animate-bounce" />
            </div>
            <div className="p-4 bg-white border border-gray-100 rounded-3xl rounded-tl-none shadow-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-sage-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-sage-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-sage-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-6 bg-white border-t border-gray-100 flex gap-4 items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message here..."
          className="flex-1 py-4 px-6 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sage-500 focus:border-transparent transition-all"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="w-14 h-14 bg-sage-600 text-white rounded-2xl flex items-center justify-center hover:bg-sage-700 disabled:opacity-50 disabled:hover:bg-sage-600 transition-all active:scale-90 shadow-lg shadow-sage-100"
        >
          <Send size={24} />
        </button>
      </form>
    </div>
  );
}
