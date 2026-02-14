import { Layout } from "@/components/layout";
import { Search, MoreVertical, Phone, Video, Image, Smile, Send, Mic, Paperclip, ArrowLeft, MessageSquare } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useState } from "react";

const CHATS = [
  {
    id: 1,
    user: "pixel_wizard",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
    lastMessage: "The isometric engine is coming along nicely! 🎮",
    time: "2m",
    unread: 2,
    online: true
  },
  {
    id: 2,
    user: "shader_guru",
    avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop",
    lastMessage: "Did you check out that new raymarching tutorial?",
    time: "1h",
    unread: 0,
    online: false
  },
  {
    id: 3,
    user: "cozy_coder",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    lastMessage: "Thanks for the tip! really appreciate it ✨",
    time: "3h",
    unread: 0,
    online: true
  }
];

const MESSAGES = [
  { id: 1, sender: "them", content: "Yo! Saw your latest post about the voxel engine. Looks sick!", time: "10:30 AM" },
  { id: 2, sender: "me", content: "Thanks! It's been a grind properly culling the hidden faces.", time: "10:32 AM" },
  { id: 3, sender: "them", content: "Are you using greedy meshing?", time: "10:33 AM" },
  { id: 4, sender: "me", content: "Yeah, but the chunk updates are still lagging a bit on lower-end hardware.", time: "10:35 AM" },
  { id: 5, sender: "them", content: "The isometric engine is coming along nicely! 🎮", time: "10:36 AM" }
];

export default function Messages() {
  const [selectedChat, setSelectedChat] = useState(CHATS[0]);
  const [inputText, setInputText] = useState("");

  return (
    <Layout>
      <div className="h-[calc(100vh-64px)] md:h-[calc(100vh-2rem)] flex flex-col md:flex-row overflow-hidden rounded-2xl border border-border/50 bg-background/30 backdrop-blur-3xl shadow-2xl relative">
        {/* Chat List */}
        <div className={cn(
          "w-full md:w-80 border-r border-border/50 flex flex-col bg-card/10",
          selectedChat && "hidden md:flex" // Hide on mobile if chat selected
        )}>
          <div className="p-4 border-b border-border/50 backdrop-blur-md sticky top-0 z-10">
            <h2 className="text-xl font-bold font-display mb-4">Comms Uplink</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search signals..." 
                className="w-full bg-background/50 border border-border/50 rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/70"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
            {CHATS.map(chat => (
              <div 
                key={chat.id}
                onClick={() => setSelectedChat(chat)}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 group",
                  selectedChat?.id === chat.id 
                    ? "bg-primary/10 border border-primary/20" 
                    : "hover:bg-muted/30 border border-transparent"
                )}
              >
                <div className="relative">
                  <Avatar className="w-12 h-12 border border-border/50">
                    <AvatarImage src={chat.avatar} />
                    <AvatarFallback>{chat.user[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  {chat.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className={cn("font-bold text-sm truncate", selectedChat?.id === chat.id && "text-primary")}>
                      {chat.user}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{chat.time}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground truncate max-w-[140px] group-hover:text-foreground/80 transition-colors">
                      {chat.lastMessage}
                    </p>
                    {chat.unread > 0 && (
                      <span className="w-5 h-5 bg-primary text-primary-foreground rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm">
                        {chat.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className={cn(
          "flex-1 flex flex-col bg-background/20",
          !selectedChat && "hidden md:flex", // Hide on mobile if no chat selected
          selectedChat && "flex h-full"
        )}>
          {/* Header */}
          {selectedChat ? (
            <>
              <div className="h-16 border-b border-border/50 flex items-center justify-between px-4 md:px-6 bg-background/40 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setSelectedChat(null)} // Back button for mobile
                    className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <Avatar className="w-8 h-8 md:w-10 md:h-10 border border-border/50">
                    <AvatarImage src={selectedChat.avatar} />
                    <AvatarFallback>{selectedChat.user[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-sm flex items-center gap-2">
                      {selectedChat.user}
                      {selectedChat.online && <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />}
                    </h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="text-primary font-mono text-[10px]">ENCRYPTED::AES-256</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 md:gap-2">
                  <button className="p-2 hover:bg-muted/50 rounded-full transition-colors text-muted-foreground hover:text-primary">
                    <Phone className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                  <button className="p-2 hover:bg-muted/50 rounded-full transition-colors text-muted-foreground hover:text-primary">
                    <Video className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                  <button className="p-2 hover:bg-muted/50 rounded-full transition-colors text-muted-foreground hover:text-foreground">
                    <MoreVertical className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
                 <div className="flex justify-center my-4">
                   <span className="text-[10px] font-mono text-muted-foreground bg-muted/30 px-3 py-1 rounded-full border border-border/20">
                     System: Secure Channel Established
                   </span>
                 </div>
                 
                {MESSAGES.map(msg => (
                  <div 
                    key={msg.id} 
                    className={cn(
                      "flex gap-3 max-w-[85%] md:max-w-[80%]",
                      msg.sender === "me" ? "ml-auto flex-row-reverse" : ""
                    )}
                  >
                    {msg.sender !== "me" && (
                       <Avatar className="w-6 h-6 md:w-8 md:h-8 mt-1 border border-border/50">
                        <AvatarImage src={selectedChat.avatar} />
                        <AvatarFallback>{selectedChat.user[0].toUpperCase()}</AvatarFallback>
                      </Avatar>
                    )}
                    
                    <div className={cn(
                      "rounded-2xl p-3 md:p-4 shadow-sm relative group",
                      msg.sender === "me" 
                        ? "bg-primary text-primary-foreground rounded-tr-sm" 
                        : "bg-card border border-border/50 rounded-tl-sm"
                    )}>
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                      <span className={cn(
                        "text-[10px] absolute bottom-1 right-3 opacity-0 group-hover:opacity-100 transition-opacity",
                        msg.sender === "me" ? "text-primary-foreground/70" : "text-muted-foreground"
                      )}>
                        {msg.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input */}
              <div className="p-3 md:p-4 bg-background/40 backdrop-blur-md border-t border-border/50">
                <div className="flex items-end gap-2 bg-card/50 border border-border/50 rounded-2xl p-2 focus-within:ring-1 focus-within:ring-primary/50 focus-within:border-primary/50 transition-all">
                  <button className="p-2 text-muted-foreground hover:text-primary transition-colors hover:bg-muted/50 rounded-xl">
                    <Paperclip className="w-5 h-5" />
                  </button>
                  <textarea 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Transmit message..."
                    className="flex-1 bg-transparent border-none focus:outline-none text-sm resize-none py-2.5 max-h-32 min-h-[44px]"
                    rows={1}
                  />
                  <div className="flex gap-1">
                     <button className="hidden md:block p-2 text-muted-foreground hover:text-primary transition-colors hover:bg-muted/50 rounded-xl">
                      <Smile className="w-5 h-5" />
                    </button>
                     {inputText.length > 0 ? (
                       <button className="p-2 bg-primary text-primary-foreground rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95">
                         <Send className="w-5 h-5" />
                       </button>
                     ) : (
                       <button className="p-2 text-muted-foreground hover:text-primary transition-colors hover:bg-muted/50 rounded-xl">
                        <Mic className="w-5 h-5" />
                       </button>
                     )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
              <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="w-8 h-8 opacity-50" />
              </div>
              <h3 className="text-lg font-bold mb-2">Comms Uplink Ready</h3>
              <p className="max-w-xs">Select a secure channel from the list to begin transmission.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
