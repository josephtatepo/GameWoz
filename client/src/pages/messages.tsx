import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Send, ArrowLeft, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { fetchWithAuth } from "@/lib/api";
import { useLocation } from "wouter";

export default function Messages() {
  const { user } = useAuth();
  const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(null);
  const [msgInput, setMsgInput] = useState("");
  const [showNewMsg, setShowNewMsg] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterQuery, setFilterQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [location] = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const toUser = params.get("to");
    if (toUser) {
      setSelectedPartnerId(parseInt(toUser));
    }
  }, [location]);

  const { data: partners } = useQuery({
    queryKey: ["/api/messages/partners"],
    queryFn: async () => {
      const res = await fetchWithAuth("/api/messages/partners");
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && !user.isGuest,
  });

  const { data: searchResults } = useQuery({
    queryKey: ["/api/users/search", searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) return [];
      const res = await fetchWithAuth(`/api/users/search?q=${encodeURIComponent(searchQuery)}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!searchQuery.trim() && showNewMsg,
  });

  const { data: selectedUser } = useQuery({
    queryKey: ["/api/users", selectedPartnerId],
    queryFn: async () => {
      const res = await fetch(`/api/users/${selectedPartnerId}`);
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!selectedPartnerId,
  });

  const { data: chatMessages, refetch: refetchMessages } = useQuery({
    queryKey: ["/api/messages", selectedPartnerId],
    queryFn: async () => {
      if (!selectedPartnerId) return [];
      const res = await fetchWithAuth(`/api/messages/${selectedPartnerId}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!selectedPartnerId,
    refetchInterval: 5000,
  });

  const [sendError, setSendError] = useState("");

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      setSendError("");
      const res = await fetchWithAuth("/api/messages", {
        method: "POST",
        body: JSON.stringify({ receiverId: selectedPartnerId, content }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to send message");
      }
      return res.json();
    },
    onSuccess: () => {
      setMsgInput("");
      setSendError("");
      refetchMessages();
      queryClient.invalidateQueries({ queryKey: ["/api/messages/partners"] });
    },
    onError: (err: Error) => {
      setSendError(err.message);
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const contactList = partners || [];
  const filteredContacts = filterQuery
    ? contactList.filter((p: any) =>
        (p.displayName || p.username || "").toLowerCase().includes(filterQuery.toLowerCase()) ||
        (p.handle || "").toLowerCase().includes(filterQuery.toLowerCase())
      )
    : contactList;
  const selectedPartner = selectedUser || contactList.find((p: any) => p.id === selectedPartnerId);
  const msgs = chatMessages || [];

  const handleSend = () => {
    if (!msgInput.trim() || !selectedPartnerId) return;
    sendMutation.mutate(msgInput.trim());
  };

  const startConversation = (userId: number) => {
    setSelectedPartnerId(userId);
    setShowNewMsg(false);
    setSearchQuery("");
    setSendError("");
  };

  const timeAgo = (date: string) => {
    if (!date) return "";
    const now = new Date();
    const then = new Date(date);
    const diff = Math.floor((now.getTime() - then.getTime()) / 1000);
    if (diff < 60) return "now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  };

  const showChatPanel = selectedPartnerId !== null;

  return (
    <Layout>
      <div className="flex h-[calc(100vh-theme(spacing.16))] md:h-[calc(100vh-theme(spacing.8))]">
        <div className={cn(
          "w-full md:w-80 border-r border-border flex flex-col bg-background",
          showChatPanel ? "hidden md:flex" : "flex"
        )}>
          <div className="p-4 border-b border-border">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h1 data-testid="text-comms-title" className="text-xl sm:text-2xl font-display font-black uppercase tracking-tighter">Comms</h1>
              {user && !user.isGuest && (
                <button
                  data-testid="button-new-message"
                  onClick={() => setShowNewMsg(!showNewMsg)}
                  className="p-2 hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
                >
                  {showNewMsg ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </button>
              )}
            </div>
            {showNewMsg ? (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  data-testid="input-search-users"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="SEARCH USERS..."
                  className="w-full bg-muted/50 border border-primary/30 focus:border-primary rounded-none py-2 pl-9 pr-4 text-sm font-mono placeholder:text-muted-foreground focus:outline-none transition-colors"
                  autoFocus
                />
              </div>
            ) : (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  data-testid="input-search-comms"
                  type="text"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="FILTER CHANNELS..."
                  className="w-full bg-muted/50 border border-transparent focus:border-border rounded-none py-2 pl-9 pr-4 text-sm font-mono placeholder:text-muted-foreground focus:outline-none transition-colors"
                />
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {showNewMsg && searchQuery.trim() ? (
              <>
                {(searchResults || []).length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground text-sm font-mono">
                    [NO USERS FOUND]
                  </div>
                ) : (
                  (searchResults || []).map((u: any) => (
                    <div
                      key={u.id}
                      data-testid={`search-result-${u.id}`}
                      onClick={() => startConversation(u.id)}
                      className="flex items-center gap-3 p-4 border-b border-border cursor-pointer hover:bg-white/5 transition-colors"
                    >
                      <Avatar className="w-10 h-10 rounded-none border border-border">
                        <AvatarImage src={u.avatar || ""} className="grayscale" />
                        <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono">{(u.username || "?")[0].toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <span className="font-bold text-sm truncate uppercase tracking-wide block">{u.displayName || u.username}</span>
                        <span className="text-xs text-muted-foreground font-mono">@{u.handle || u.username}</span>
                      </div>
                    </div>
                  ))
                )}
              </>
            ) : (
              <>
                {filteredContacts.length === 0 && (
                  <div className="p-6 text-center text-muted-foreground text-sm font-mono">
                    {filterQuery ? "[NO MATCHING CHANNELS]" : "[NO ACTIVE CHANNELS]"}
                    {!filterQuery && user && !user.isGuest && (
                      <button
                        onClick={() => setShowNewMsg(true)}
                        className="block mx-auto mt-3 text-primary hover:underline text-xs"
                      >
                        Start a new conversation
                      </button>
                    )}
                  </div>
                )}
                {filteredContacts.map((contact: any) => (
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
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-bold text-sm truncate uppercase tracking-wide">{contact.displayName || contact.username}</span>
                        {contact.lastMessageAt && (
                          <span className="text-[10px] text-muted-foreground font-mono shrink-0 ml-2">{timeAgo(contact.lastMessageAt)}</span>
                        )}
                      </div>
                      {contact.lastMessage ? (
                        <p className="text-xs text-muted-foreground truncate font-mono">{contact.lastMessage}</p>
                      ) : (
                        <p className="text-xs text-muted-foreground truncate font-mono">@{contact.handle || contact.username}</p>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        <div className={cn(
          "flex-1 flex-col bg-background/50 backdrop-blur-sm",
          showChatPanel ? "flex" : "hidden md:flex"
        )}>
          {selectedPartner ? (
            <>
              <div className="h-14 sm:h-16 border-b border-border flex items-center justify-between px-4 sm:px-6 bg-background/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <button
                    data-testid="button-back-chat"
                    onClick={() => setSelectedPartnerId(null)}
                    className="md:hidden p-1 hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground mr-1"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <Avatar className="w-7 h-7 sm:w-8 sm:h-8 rounded-none border border-border">
                    <AvatarImage src={selectedPartner.avatar || ""} className="grayscale" />
                    <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono text-xs">{(selectedPartner.username || "?")[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-bold text-xs sm:text-sm uppercase tracking-widest">{selectedPartner.displayName || selectedPartner.username}</div>
                    <span className="text-[10px] font-mono text-muted-foreground uppercase">@{selectedPartner.handle || selectedPartner.username}</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
                <div className="flex justify-center my-4">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest border border-border px-3 py-1">System: Encryption Enabled</span>
                </div>

                {msgs.length === 0 && (
                  <div className="flex justify-center my-8">
                    <span className="text-xs font-mono text-muted-foreground">Send a message to start the conversation</span>
                  </div>
                )}

                {msgs.map((msg: any) => {
                  const isMe = msg.senderId === user?.id;
                  return (
                    <div
                      key={msg.id}
                      className={cn("flex gap-3 sm:gap-4 max-w-[90%] sm:max-w-[80%]", isMe ? "ml-auto flex-row-reverse" : "")}
                    >
                      {!isMe && (
                        <Avatar className="w-7 h-7 sm:w-8 sm:h-8 rounded-none border border-border mt-1 shrink-0">
                          <AvatarImage src={selectedPartner.avatar || ""} className="grayscale" />
                          <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono text-xs">{(selectedPartner.username || "?")[0].toUpperCase()}</AvatarFallback>
                        </Avatar>
                      )}
                      <div className="min-w-0">
                        <div className={cn("flex items-end gap-2 mb-1", isMe ? "flex-row-reverse" : "")}>
                          <span className="font-bold text-xs uppercase tracking-wide">{isMe ? "You" : selectedPartner.username}</span>
                          <span className="text-[10px] font-mono text-muted-foreground">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <div className={cn(
                          "p-3 sm:p-4 text-sm leading-relaxed border break-words",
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

              <div className="p-3 sm:p-4 border-t border-border bg-background">
                {sendError && (
                  <div className="mb-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                    {sendError}
                  </div>
                )}
                <div className="flex items-end gap-2 bg-white/5 border border-white/10 p-2 rounded-xl focus-within:border-white/30 transition-colors">
                  <textarea
                    data-testid="input-message"
                    value={msgInput}
                    onChange={(e) => setMsgInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent border-none focus:ring-0 resize-none h-10 min-h-[40px] max-h-[120px] py-2 text-sm placeholder:text-muted-foreground/50"
                  />
                  <button
                    data-testid="button-send-message"
                    onClick={handleSend}
                    className={cn("p-2 transition-colors shrink-0", msgInput ? "text-primary hover:text-white" : "text-muted-foreground")}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono text-sm p-4 text-center">
              [SELECT A CHANNEL TO BEGIN TRANSMISSION]
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
