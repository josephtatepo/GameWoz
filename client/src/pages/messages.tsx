import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, MoreHorizontal, Phone, Video, Send, Plus, Image, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const CONTACTS = [
  { id: 1, name: "sys_admin_01", handle: "@root_access", avatar: "/assets/circuit-board.jpg", status: "online", lastMsg: "Did you deploy the new node?", time: "2m" },
  { id: 2, name: "voxel_builder", handle: "@construct_v2", avatar: "/assets/brutalist-arch.jpg", status: "idle", lastMsg: "The rendering pipeline is stuck.", time: "1h" },
  { id: 3, name: "logic_gate_keeper", handle: "@bool_true", avatar: "/assets/code-matrix.jpg", status: "offline", lastMsg: "True. It compiles.", time: "3h" },
  { id: 4, name: "neon_runner", handle: "@cyber_punk", avatar: null, status: "online", lastMsg: "Check the bounty board.", time: "5h" },
  { id: 5, name: "retro_fan", handle: "@8bit_hero", avatar: null, status: "offline", lastMsg: "Anyone up for Pong?", time: "1d" },
];

const MESSAGES = [
  { id: 1, sender: "sys_admin_01", content: "System check complete. All nodes are green.", time: "10:00 AM", isMe: false },
  { id: 2, sender: "me", content: "Copy that. Initializing the swarm protocol now.", time: "10:02 AM", isMe: true },
  { id: 3, sender: "sys_admin_01", content: "Latency is looking good. Sub-10ms across the board.", time: "10:03 AM", isMe: false },
  { id: 4, sender: "sys_admin_01", content: "Did you deploy the new node?", time: "10:05 AM", isMe: false },
];

export default function Messages() {
  const [selectedContact, setSelectedContact] = useState(CONTACTS[0]);
  const [msgInput, setMsgInput] = useState("");

  return (
    <Layout>
      <div className="flex h-[calc(100vh-theme(spacing.24))] md:h-[calc(100vh-theme(spacing.8))] border-b border-border md:border-b-0">
        {/* Contact List */}
        <div className="w-full md:w-80 border-r border-border flex flex-col bg-background">
          <div className="p-4 border-b border-border">
            <h1 data-testid="text-comms-title" className="text-2xl font-display font-black uppercase tracking-tighter mb-4">Comms</h1>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="SEARCH FREQUENCY..." 
                className="w-full bg-muted/50 border border-transparent focus:border-border rounded-none py-2 pl-9 pr-4 text-sm font-mono placeholder:text-muted-foreground focus:outline-none transition-colors"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {CONTACTS.map(contact => (
              <div 
                key={contact.id}
                onClick={() => setSelectedContact(contact)}
                className={cn(
                  "flex items-center gap-3 p-4 border-b border-border cursor-pointer hover:bg-white/5 transition-colors group",
                  selectedContact.id === contact.id ? "bg-white/10" : ""
                )}
              >
                <div className="relative">
                  <Avatar className="w-10 h-10 rounded-none border border-border">
                    <AvatarImage src={contact.avatar || ""} className="grayscale" />
                    <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono">{contact.name[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className={cn(
                    "absolute -bottom-1 -right-1 w-2.5 h-2.5 border border-black",
                    contact.status === "online" ? "bg-green-500" : 
                    contact.status === "idle" ? "bg-yellow-500" : "bg-neutral-600"
                  )} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm truncate uppercase tracking-wide">{contact.name}</span>
                    <span className="text-[10px] font-mono text-muted-foreground">{contact.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate font-mono">{contact.lastMsg}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area - Hidden on mobile if no contact selected (simplified for now) */}
        <div className="hidden md:flex flex-1 flex-col bg-background/50 backdrop-blur-sm">
          {/* Chat Header */}
          <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-background/80 backdrop-blur-md sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <Avatar className="w-8 h-8 rounded-none border border-border">
                <AvatarImage src={selectedContact.avatar || ""} className="grayscale" />
                <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono">{selectedContact.name[0].toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-bold text-sm uppercase tracking-widest">{selectedContact.name}</div>
                <div className="flex items-center gap-1.5">
                  <div className={cn(
                    "w-1.5 h-1.5",
                    selectedContact.status === "online" ? "bg-green-500 animate-pulse" : 
                    selectedContact.status === "idle" ? "bg-yellow-500" : "bg-neutral-600"
                  )} />
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">{selectedContact.status}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground">
                <Phone className="w-4 h-4" />
              </button>
              <button className="p-2 hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground">
                <Video className="w-4 h-4" />
              </button>
              <button className="p-2 hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex justify-center my-4">
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest border border-border px-3 py-1">System: Encryption Enabled</span>
            </div>
            
            {MESSAGES.map((msg) => (
              <div 
                key={msg.id} 
                className={cn(
                  "flex gap-4 max-w-[80%]",
                  msg.isMe ? "ml-auto flex-row-reverse" : ""
                )}
              >
                {!msg.isMe && (
                  <Avatar className="w-8 h-8 rounded-none border border-border mt-1">
                    <AvatarImage src={selectedContact.avatar || ""} className="grayscale" />
                    <AvatarFallback className="rounded-none bg-neutral-900 text-white font-mono">{selectedContact.name[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                )}
                
                <div>
                  <div className={cn(
                    "flex items-end gap-2 mb-1",
                    msg.isMe ? "flex-row-reverse" : ""
                  )}>
                    <span className="font-bold text-xs uppercase tracking-wide">{msg.sender === "me" ? "You" : msg.sender}</span>
                    <span className="text-[10px] font-mono text-muted-foreground">{msg.time}</span>
                  </div>
                  <div className={cn(
                    "p-4 text-sm leading-relaxed border",
                    msg.isMe 
                      ? "bg-primary text-black border-primary font-medium" 
                      : "bg-white/5 text-foreground border-white/10"
                  )}>
                    {msg.content}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-border bg-background">
            <div className="flex items-end gap-2 bg-white/5 border border-white/10 p-2 focus-within:border-white/30 transition-colors">
              <button className="p-2 text-muted-foreground hover:text-white transition-colors">
                <Plus className="w-5 h-5" />
              </button>
              <textarea 
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                placeholder="TRANSMIT MESSAGE..." 
                className="flex-1 bg-transparent border-none focus:ring-0 resize-none h-10 min-h-[40px] max-h-[120px] py-2 font-mono text-sm placeholder:text-muted-foreground/50"
              />
              <div className="flex gap-1">
                <button className="p-2 text-muted-foreground hover:text-white transition-colors">
                  <Image className="w-4 h-4" />
                </button>
                <button className={cn(
                  "p-2 transition-colors",
                  msgInput ? "text-primary hover:text-white" : "text-muted-foreground"
                )}>
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
