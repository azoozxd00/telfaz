import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Send, Plus, Loader2, Bot, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Streamdown } from 'streamdown';

declare const puter: any;

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

const MODELS = [
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini' },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
  { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite' },
  { id: 'gpt-5.4-nano', name: 'GPT-5.4 Nano' },
];

export default function Chat() {
  const [, navigate] = useLocation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [selectedModel, setSelectedModel] = useState(MODELS[0].id);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingContent, scrollToBottom]);

  // Load history from Puter KV
  useEffect(() => {
    const loadHistory = async () => {
      try {
        if (typeof puter !== 'undefined' && puter.kv) {
          const saved = await puter.kv.get('telfaz_chat_history');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) setMessages(parsed.slice(-50));
          }
        }
      } catch (e) {
        console.log('Could not load chat history');
      }
    };
    loadHistory();
  }, []);

  // Save history to Puter KV
  const saveHistory = useCallback(async (msgs: Message[]) => {
    try {
      if (typeof puter !== 'undefined' && puter.kv) {
        await puter.kv.set('telfaz_chat_history', JSON.stringify(msgs.slice(-50)));
      }
    } catch (e) {
      console.log('Could not save chat history');
    }
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    setError(null);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setStreamingContent('');

    try {
      // Build conversation context (last 10 messages)
      const context = newMessages.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
      }));

      const response = await puter.ai.chat(context, {
        model: selectedModel,
        stream: true,
      });

      let fullContent = '';
      for await (const part of response) {
        const text = part?.text || '';
        fullContent += text;
        setStreamingContent(fullContent);
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fullContent,
        timestamp: Date.now(),
      };

      const finalMessages = [...newMessages, assistantMessage];
      setMessages(finalMessages);
      setStreamingContent('');
      saveHistory(finalMessages);
    } catch (e: any) {
      console.error('Chat error:', e);
      setError(e?.message || 'Failed to get AI response. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const newChat = () => {
    setMessages([]);
    setStreamingContent('');
    setError(null);
  };

  return (
    <div className="h-screen flex flex-col bg-background relative">
      {/* Grid bg */}
      <div className="fixed inset-0 grid-bg opacity-20 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-4 py-3 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg hover:bg-secondary/50 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-semibold font-[Orbitron] neon-text">Chat Assistant</h1>
            <p className="text-xs text-muted-foreground">AI-powered conversations</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-secondary/50 border border-border/50 text-xs text-foreground focus:outline-none focus:border-[oklch(0.78_0.15_192/50%)]"
          >
            {MODELS.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <button onClick={newChat} className="p-2 rounded-lg hover:bg-secondary/50 transition-colors" title="New Chat">
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto relative z-10 px-4 py-6">
        {messages.length === 0 && !streamingContent && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 rounded-2xl bg-[oklch(0.78_0.15_192/10%)] border border-[oklch(0.78_0.15_192/20%)] flex items-center justify-center mb-6">
              <Sparkles className="w-10 h-10 text-[oklch(0.85_0.18_192)]" />
            </div>
            <h2 className="text-xl font-semibold font-[Orbitron] mb-2 neon-text">Start a Conversation</h2>
            <p className="text-sm text-muted-foreground max-w-md">
              Ask anything. The AI is ready to assist you with creative writing, coding, analysis, and more.
            </p>
          </div>
        )}

        <div className="max-w-3xl mx-auto space-y-6">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-lg bg-[oklch(0.78_0.15_192/15%)] border border-[oklch(0.78_0.15_192/30%)] flex items-center justify-center flex-shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-[oklch(0.85_0.18_192)]" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-[oklch(0.78_0.15_192/15%)] border border-[oklch(0.78_0.15_192/20%)]'
                    : 'glass-card'
                }`}>
                  {msg.role === 'assistant' ? (
                    <div className="text-sm leading-relaxed prose prose-invert prose-sm max-w-none">
                      <Streamdown>{msg.content}</Streamdown>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-lg bg-[oklch(0.65_0.2_340/15%)] border border-[oklch(0.65_0.2_340/30%)] flex items-center justify-center flex-shrink-0 mt-1">
                    <User className="w-4 h-4 text-[oklch(0.75_0.25_340)]" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Streaming response */}
          {streamingContent && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3 justify-start"
            >
              <div className="w-8 h-8 rounded-lg bg-[oklch(0.78_0.15_192/15%)] border border-[oklch(0.78_0.15_192/30%)] flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4 text-[oklch(0.85_0.18_192)]" />
              </div>
              <div className="max-w-[80%] glass-card rounded-xl px-4 py-3">
                <div className="text-sm leading-relaxed prose prose-invert prose-sm max-w-none">
                  <Streamdown>{streamingContent}</Streamdown>
                </div>
              </div>
            </motion.div>
          )}

          {/* Loading indicator */}
          {isLoading && !streamingContent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3 justify-start"
            >
              <div className="w-8 h-8 rounded-lg bg-[oklch(0.78_0.15_192/15%)] border border-[oklch(0.78_0.15_192/30%)] flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-[oklch(0.85_0.18_192)]" />
              </div>
              <div className="glass-card rounded-xl px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[oklch(0.78_0.15_192)] animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-[oklch(0.78_0.15_192)] animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-[oklch(0.78_0.15_192)] animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </motion.div>
          )}

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-sm text-destructive"
            >
              {error}
            </motion.div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="relative z-10 border-t border-border/50 bg-background/80 backdrop-blur-xl p-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-3 glass-card rounded-xl p-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              rows={1}
              className="flex-1 bg-transparent border-none outline-none resize-none text-sm text-foreground placeholder:text-muted-foreground px-3 py-2 max-h-32"
              style={{ minHeight: '40px' }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              className="p-2.5 rounded-lg bg-[oklch(0.78_0.15_192)] text-black disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[oklch(0.85_0.15_192)] transition-colors btn-press"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 text-center">
            Powered by Puter.js — Free AI, no API keys required
          </p>
        </div>
      </div>
    </div>
  );
}
