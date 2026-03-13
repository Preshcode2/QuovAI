import { useState, useRef, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { useGetChat, useProcessOcr, useDeleteChat, type AiAnalysis, type Message } from "@workspace/api-client-react";
import { useChatStream } from "@/hooks/use-chat-stream";
import { Button, Input, Card, Badge } from "@/components/ui-elements";
import { Send, Upload, Sparkles, AlertCircle, Bot, User, Flame, Zap, ShieldAlert, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatPage() {
  const { chatId } = useParams();
  const [, setLocation] = useLocation();
  const { data: chatData, isLoading } = useGetChat(chatId || "");
  const deleteChat = useDeleteChat();
  const processOcr = useProcessOcr();
  const { sendMessage, isStreaming, streamText, analysis: streamedAnalysis, setAnalysis: setStreamAnalysis } = useChatStream(chatId || "");
  
  const [content, setContent] = useState("");
  const [tone, setTone] = useState<"charmer" | "witty" | "closer">("charmer");
  const [localMessages, setLocalMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [localAnalysis, setLocalAnalysis] = useState<AiAnalysis | null>(null);

  // Sync DB messages to local state when loaded
  useEffect(() => {
    if (chatData?.messages) {
      setLocalMessages(chatData.messages);
    }
  }, [chatData?.messages]);

  // Keep scroll at bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [localMessages, streamText, localAnalysis, streamedAnalysis]);

  // Merge streamed analysis to local view
  useEffect(() => {
    if (streamedAnalysis) {
      setLocalAnalysis(streamedAnalysis);
    }
  }, [streamedAnalysis]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isStreaming) return;
    
    const userMsg: Message = { id: Date.now().toString(), chatId: chatId!, role: "user", content, createdAt: new Date().toISOString() };
    setLocalMessages(prev => [...prev, userMsg]);
    setContent("");
    setStreamAnalysis(null);
    setLocalAnalysis(null);
    
    await sendMessage(content, tone);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !chatId) return;
    
    try {
      const result = await processOcr.mutateAsync({ chatId, data: { image: file } });
      setContent(`[Screenshot Extracted Text]:\n${result.extractedText}`);
      setLocalAnalysis(result.analysis);
    } catch (err) {
      console.error(err);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDelete = async () => {
    if (!chatId || !confirm("Are you sure you want to delete this chat?")) return;
    await deleteChat.mutateAsync({ chatId });
    setLocation("/dashboard");
  };

  if (isLoading) return <AppLayout><div className="flex h-full items-center justify-center"><div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin"/></div></AppLayout>;

  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-background relative overflow-hidden">
        {/* Header */}
        <header className="px-6 py-4 border-b border-border/50 bg-card/30 backdrop-blur-md flex items-center justify-between z-10">
          <div>
            <h2 className="font-display font-semibold text-white">{chatData?.title || "Analysis Session"}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs text-muted-foreground">Cascade Model Active</span>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={handleDelete} className="text-muted-foreground hover:text-destructive">
            <Trash2 className="size-5" />
          </Button>
        </header>

        {/* Message Thread */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 pb-32 scroll-smooth">
          {localMessages.length === 0 && !isStreaming && !localAnalysis && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
              <Bot className="size-16 mb-4 text-primary" />
              <p className="text-lg">No messages yet.<br/>Upload a screenshot or send a message to begin.</p>
            </div>
          )}

          {localMessages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {/* Streaming Optimistic Message */}
          {isStreaming && (
            <MessageBubble message={{ id: 'streaming', chatId: chatId!, role: "assistant", content: streamText, createdAt: new Date().toISOString() }} isStreaming />
          )}

          {/* Analysis Cards */}
          <AnimatePresence>
            {localAnalysis && !isStreaming && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-3xl mx-auto space-y-4">
                <AnalysisVisualizer analysis={localAnalysis} />
                <div className="grid sm:grid-cols-3 gap-4">
                  <ResponseCard title="Charmer" content={localAnalysis.charmerResponse} onUse={() => setContent(localAnalysis.charmerResponse)} />
                  <ResponseCard title="Witty" content={localAnalysis.wittyResponse} onUse={() => setContent(localAnalysis.wittyResponse)} />
                  <ResponseCard title="Closer" content={localAnalysis.closerResponse} onUse={() => setContent(localAnalysis.closerResponse)} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-background via-background to-transparent z-20">
          <div className="max-w-3xl mx-auto">
            {/* Tone Selector */}
            <div className="flex items-center gap-2 mb-3 px-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mr-2">Tone:</span>
              {(["charmer", "witty", "closer"] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 capitalize",
                    tone === t ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-card text-muted-foreground hover:text-white border border-border"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            <form onSubmit={handleSend} className="relative flex items-end gap-2 bg-card border border-border/50 rounded-2xl p-2 shadow-2xl focus-within:ring-2 ring-primary/50 transition-all">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
              <Button 
                type="button" 
                variant="ghost" 
                size="icon" 
                className="shrink-0 text-muted-foreground hover:text-primary mb-0.5"
                onClick={() => fileInputRef.current?.click()}
                disabled={isStreaming || processOcr.isPending}
                title="Upload Screenshot"
              >
                {processOcr.isPending ? <div className="size-5 rounded-full border-2 border-primary border-t-transparent animate-spin"/> : <Upload className="size-5" />}
              </Button>
              
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Type your message or extracted text..."
                className="flex-1 max-h-32 min-h-[44px] bg-transparent resize-none outline-none py-3 text-sm text-foreground placeholder:text-muted-foreground"
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); } }}
              />

              <Button 
                type="submit" 
                size="icon" 
                disabled={!content.trim() || isStreaming || processOcr.isPending}
                className="shrink-0 mb-0.5 rounded-xl bg-gradient-to-tr from-primary to-accent hover:brightness-110"
              >
                <Send className="size-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function MessageBubble({ message, isStreaming }: { message: Message, isStreaming?: boolean }) {
  const isUser = message.role === "user";
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className={cn("flex w-full max-w-3xl mx-auto gap-4", isUser ? "flex-row-reverse" : "")}
    >
      <div className={cn("size-8 shrink-0 rounded-full flex items-center justify-center mt-1 shadow-md", isUser ? "bg-white/10" : "bg-gradient-to-br from-primary to-accent")}>
        {isUser ? <User className="size-4 text-white" /> : <Bot className="size-4 text-white" />}
      </div>
      <div className={cn(
        "px-5 py-3.5 rounded-2xl max-w-[85%] leading-relaxed text-[15px]",
        isUser 
          ? "bg-secondary text-white rounded-tr-sm" 
          : "bg-card border border-border shadow-xl rounded-tl-sm text-white/90"
      )}>
        {message.content ? message.content.split('\n').map((line, i) => (
          <span key={i}>{line}<br/></span>
        )) : isStreaming ? <span className="animate-pulse">Thinking...</span> : null}
      </div>
    </motion.div>
  );
}

function AnalysisVisualizer({ analysis }: { analysis: AiAnalysis }) {
  return (
    <Card className="p-6 bg-gradient-to-b from-card to-background border-primary/20 flex flex-col md:flex-row gap-8 items-center justify-between">
      <div className="flex items-center gap-6">
        <div className="relative size-24 flex items-center justify-center">
          <svg className="absolute inset-0 size-full transform -rotate-90">
            <circle cx="48" cy="48" r="44" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-secondary" />
            <circle cx="48" cy="48" r="44" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-primary transition-all duration-1000 ease-out" strokeDasharray={`${analysis.flirtScore * 2.76} 276`} />
          </svg>
          <div className="text-center">
            <span className="text-3xl font-display font-bold text-white">{analysis.flirtScore}</span>
          </div>
        </div>
        <div>
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">Flirt Score <Sparkles className="size-4 text-primary"/></h3>
          <p className="text-sm text-muted-foreground">Overall match quality</p>
        </div>
      </div>
      
      <div className="flex-1 grid grid-cols-3 gap-4 w-full">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase"><Flame className="size-3 text-orange-500"/> Interest</div>
          <Badge variant="outline" className="text-sm bg-black/40 py-1">{analysis.interestLevel}</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase"><Zap className="size-3 text-yellow-500"/> Energy</div>
          <Badge variant="outline" className="text-sm bg-black/40 py-1">{analysis.energy}</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase"><ShieldAlert className="size-3 text-red-500"/> Risk</div>
          <Badge variant="outline" className="text-sm bg-black/40 py-1">{analysis.risk}</Badge>
        </div>
      </div>
    </Card>
  );
}

function ResponseCard({ title, content, onUse }: { title: string, content: string, onUse: () => void }) {
  return (
    <Card className="p-5 bg-card/60 hover:bg-card hover:border-primary/40 transition-all cursor-pointer group flex flex-col justify-between" onClick={onUse}>
      <div>
        <h4 className="font-semibold text-white mb-2 pb-2 border-b border-white/5 group-hover:text-primary transition-colors">{title}</h4>
        <p className="text-sm text-muted-foreground italic leading-relaxed mb-4">"{content}"</p>
      </div>
      <div className="text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
        Use Response <Send className="size-3" />
      </div>
    </Card>
  );
}
