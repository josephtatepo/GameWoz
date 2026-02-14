import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, MoreHorizontal, Phone, Video, Send, Plus, Image, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";

export default function Messages() {
  const { user } = useAuth();
  const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(null);
  const [msgInput, setMsgInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: partners } = useQuery({
    queryKey: ["/api/messages/partners"],
    queryFn: async () => {
      const res = await fetch("/api/messages/partners", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && !user.isGuest,
  });

  const { data: allUsers } = useQuery({
    queryKey: ["/api/neighborhoods"],
    queryFn: async () => {
      const res = await fetch("/api/neighborhoods");
      return res.json();
    },
  });

  const { data: chatMessages, refetch: refetchMessages } = useQuery({
    queryKey: ["/api/messages", selectedPartnerId],
    queryFn: async () => {
      if (!selectedPartnerId) return [];
      const res = await fetch(`/api/messages/${selectedPartnerId}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!selectedPartnerId,
    refetchInterval: 5000,
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ receiverId: selectedPartnerId, content }),
      });
      return res.json();
    },
    onSuccess: () => {
      setMsgInput("");
      refetchMessages();
      queryClient.invalidateQueries({ queryKey: ["/api/messages/partners"] });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const contactList = partners || [];
  const selectedPartner = contactList.find((p: any) => p.id === selectedPartnerId);
  const msgs = chatMessages || [];

  const handleSend = () => {
    if (!msgInput.trim() || !selectedPartnerId) return;
    sendMutation.mutate(msgInput.trim());
  };

  return (
    <Layout>
      <div className="flex h-[calc(100vh-theme(spacing.24))] md:h-[calc(100vh-theme(spacing.8))] border-b border-border md:border-b-0">
        <div className="w-full md:w-80 border-r border-border flex flex-col bg-background">
          <div className="p-4 border-b border-border">
            <h1 data-testid="text-comms-title" className="text-2xl font-display font-black uppercase tracking-tighter mb-4">Comms</h1>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                data-testid="input-search-comms"
                type="text" 
                placeholder="SEARCH FREQUENCY..." 
                className="w-full bg-muted/50 border border-transparent focus:border-border rounded-none py-2 pl-9 pr-4 text-sm font-mono placeholder:text-muted-foreground focus:outline-none transition-colors"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {contactList.length === 0 && (
              <div className="p-6 text-center text-muted-foreground text-sm font-mono">
                [NO ACTIVE CHANNELS]
              </div>
            )}
            {contactList.map((contact: any) => (
              <div 
                key={contact.id}
                data-testid={`contact-${contact.id}`}
                onClick={() => setSelectedPartnerId(contact.id)}
                className={cn(
                  "flex items-center gap-3 p-4 border-b border-border cursor-pointer hover:bg-white/5 transition-colors group",
                  selectedPartnerId === contact.id ? "bg-white/10" : ""
                )}
              >
                <div className="relative">
                  <Avatar className="w-10 h-10 rounded-none border border-border">
                    <AvatarImage src={contact.avatar || ""} className="grayscale" />
                    <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono">{(contact.username || "?")[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm truncate uppercase tracking-wide">{contact.displayName || contact.username}</span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate font-mono">@{contact.username}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden md:flex flex-1 flex-col bg-background/50 backdrop-blur-sm">
          {selectedPartner ? (
            <>
              <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-background/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <Avatar className="w-8 h-8 rounded-none border border-border">
                    <AvatarImage src={selectedPartner.avatar || ""} className="grayscale" />
                    <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono">{(selectedPartner.username || "?")[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-bold text-sm uppercase tracking-widest">{selectedPartner.displayName || selectedPartner.username}</div>
                    <span className="text-[10px] font-mono text-muted-foreground uppercase">@{selectedPartner.username}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground">
                    <Phone className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground">
                    <Video className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="flex justify-center my-4">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest border border-border px-3 py-1">System: Encryption Enabled</span>
                </div>
                
                {msgs.map((msg: any) => {
                  const isMe = msg.senderId === user?.id;
                  return (
                    <div 
                      key={msg.id} 
                      className={cn("flex gap-4 max-w-[80%]", isMe ? "ml-auto flex-row-reverse" : "")}
                    >
                      {!isMe && (
                        <Avatar className="w-8 h-8 rounded-none border border-border mt-1">
                          <AvatarImage src={selectedPartner.avatar || ""} className="grayscale" />
                          <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono">{(selectedPartner.username || "?")[0].toUpperCase()}</AvatarFallback>
                        </Avatar>
                      )}
                      <div>
                        <div className={cn("flex items-end gap-2 mb-1", isMe ? "flex-row-reverse" : "")}>
                          <span className="font-bold text-xs uppercase tracking-wide">{isMe ? "You" : selectedPartner.username}</span>
                          <span className="text-[10px] font-mono text-muted-foreground">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <div className={cn(
                          "p-4 text-sm leading-relaxed border",
                          isMe ? "bg-primary text-black border-primary font-medium" : "bg-white/5 text-foreground border-white/10"
                        )}>
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t border-border bg-background">
                <div className="flex items-end gap-2 bg-white/5 border border-white/10 p-2 focus-within:border-white/30 transition-colors">
                  <textarea 
                    data-testid="input-message"
                    value={msgInput}
                    onChange={(e) => setMsgInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    placeholder="TRANSMIT MESSAGE..." 
                    className="flex-1 bg-transparent border-none focus:ring-0 resize-none h-10 min-h-[40px] max-h-[120px] py-2 font-mono text-sm placeholder:text-muted-foreground/50"
                  />
                  <button 
                    data-testid="button-send-message"
                    onClick={handleSend}
                    className={cn("p-2 transition-colors", msgInput ? "text-primary hover:text-white" : "text-muted-foreground")}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono text-sm">
              [SELECT A CHANNEL TO BEGIN TRANSMISSION]
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
