import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, MessageSquare, Image, Trash2, Clock, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

declare const puter: any;

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface GeneratedImage {
  id: string;
  prompt: string;
  url: string;
  timestamp: number;
}

export default function History() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<'chat' | 'images'>('chat');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [imageHistory, setImageHistory] = useState<GeneratedImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      if (typeof puter !== 'undefined' && puter.kv) {
        const chatData = await puter.kv.get('telfaz_chat_history');
        if (chatData) {
          const parsed = JSON.parse(chatData);
          if (Array.isArray(parsed)) setChatHistory(parsed);
        }

        const imgData = await puter.kv.get('telfaz_image_history');
        if (imgData) {
          const parsed = JSON.parse(imgData);
          if (Array.isArray(parsed)) setImageHistory(parsed);
        }
      }
    } catch (e) {
      console.log('Could not load history');
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    try {
      if (typeof puter !== 'undefined' && puter.kv) {
        await puter.kv.del('telfaz_chat_history');
      }
      setChatHistory([]);
      toast.success('Chat history cleared');
    } catch (e) {
      toast.error('Failed to clear chat history');
    }
  };

  const clearImages = async () => {
    try {
      if (typeof puter !== 'undefined' && puter.kv) {
        await puter.kv.del('telfaz_image_history');
      }
      setImageHistory([]);
      toast.success('Image history cleared');
    } catch (e) {
      toast.error('Failed to clear image history');
    }
  };

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleString();
  };

  return (
    <div className="min-h-screen bg-background relative">
      <div className="fixed inset-0 grid-bg opacity-20 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-4 py-3 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg hover:bg-secondary/50 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-semibold font-[Orbitron] neon-text">History</h1>
            <p className="text-xs text-muted-foreground">Your past sessions</p>
          </div>
        </div>
      </header>

      <div className="relative z-10 max-w-4xl mx-auto p-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('chat')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === 'chat'
                ? 'bg-[oklch(0.78_0.15_192/15%)] text-[oklch(0.85_0.18_192)] border border-[oklch(0.78_0.15_192/30%)]'
                : 'bg-secondary/30 text-muted-foreground border border-transparent hover:bg-secondary/50'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Chat History
            {chatHistory.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[oklch(0.78_0.15_192/20%)] text-[10px]">
                {chatHistory.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('images')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === 'images'
                ? 'bg-[oklch(0.65_0.2_340/15%)] text-[oklch(0.75_0.25_340)] border border-[oklch(0.65_0.2_340/30%)]'
                : 'bg-secondary/30 text-muted-foreground border border-transparent hover:bg-secondary/50'
            }`}
          >
            <Image className="w-4 h-4" />
            Image History
            {imageHistory.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[oklch(0.65_0.2_340/20%)] text-[10px]">
                {imageHistory.length}
              </span>
            )}
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[oklch(0.85_0.18_192)] animate-spin mb-4" />
            <p className="text-sm text-muted-foreground">Loading history...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {tab === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {chatHistory.length > 0 ? (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm text-muted-foreground">{chatHistory.length} messages</p>
                      <button
                        onClick={clearChat}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive/10 border border-destructive/30 text-xs text-destructive hover:bg-destructive/20 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Clear
                      </button>
                    </div>
                    <div className="space-y-3">
                      {chatHistory.slice().reverse().map((msg) => (
                        <div
                          key={msg.id}
                          className="glass-card p-4"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`text-xs font-semibold uppercase ${
                              msg.role === 'user' ? 'text-[oklch(0.75_0.25_340)]' : 'text-[oklch(0.85_0.18_192)]'
                            }`}>
                              {msg.role}
                            </span>
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatTime(msg.timestamp)}
                            </span>
                          </div>
                          <p className="text-sm text-foreground/80 line-clamp-3">{msg.content}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-[oklch(0.78_0.15_192/10%)] border border-[oklch(0.78_0.15_192/20%)] flex items-center justify-center mb-4">
                      <MessageSquare className="w-8 h-8 text-[oklch(0.85_0.18_192)]" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No chat history</h3>
                    <p className="text-sm text-muted-foreground max-w-md">
                      Start a conversation in the Chat Assistant to see your history here.
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {tab === 'images' && (
              <motion.div
                key="images"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {imageHistory.length > 0 ? (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm text-muted-foreground">{imageHistory.length} images</p>
                      <button
                        onClick={clearImages}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-destructive/10 border border-destructive/30 text-xs text-destructive hover:bg-destructive/20 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Clear
                      </button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {imageHistory.map((img) => (
                        <div key={img.id} className="glass-card p-2">
                          <div className="rounded-lg overflow-hidden aspect-square mb-2">
                            <img src={img.url} alt={img.prompt} className="w-full h-full object-cover" />
                          </div>
                          <p className="text-[10px] text-muted-foreground px-1 truncate">{img.prompt}</p>
                          <p className="text-[9px] text-muted-foreground/60 px-1 flex items-center gap-1 mt-0.5">
                            <Clock className="w-2.5 h-2.5" />
                            {formatTime(img.timestamp)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-[oklch(0.65_0.2_340/10%)] border border-[oklch(0.65_0.2_340/20%)] flex items-center justify-center mb-4">
                      <Image className="w-8 h-8 text-[oklch(0.75_0.25_340)]" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No image history</h3>
                    <p className="text-sm text-muted-foreground max-w-md">
                      Generate images in the Image Studio to see your history here.
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
