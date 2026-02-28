import { Layout } from "@/components/layout";
import { Play, TrendingUp, Clock, Filter, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const VIDEOS = [
  {
    id: 1,
    title: "Shader Coding Live: Raymarching Basics",
    creator: "shader_guru",
    views: "12.4k",
    time: "2 days ago",
    duration: "45:20",
    thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80"
  },
  {
    id: 2,
    title: "Pixel Art Time-lapse: Cyberpunk City",
    creator: "pixel_wizard",
    views: "8.2k",
    time: "5 hours ago",
    duration: "12:15",
    thumbnail: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80"
  },
  {
    id: 3,
    title: "Cozy UI Design Systems Explained",
    creator: "ui_softy",
    views: "5.1k",
    time: "1 week ago",
    duration: "28:00",
    thumbnail: "https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=800&q=80"
  },
  {
    id: 4,
    title: "Building a React Component Library",
    creator: "dev_sara",
    views: "3.2k",
    time: "3 days ago",
    duration: "1:02:30",
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80"
  }
];

export default function Videos() {
  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/50 p-4 flex items-center justify-between">
        <h2 className="text-xl font-bold font-display flex items-center gap-2">
          <Play className="w-5 h-5 fill-primary text-primary" />
          Theater
        </h2>
        <div className="flex gap-2">
          <button className="p-2 hover:bg-muted rounded-full transition-colors">
            <Search className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="p-2 hover:bg-muted rounded-full transition-colors">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </header>

      <div className="p-4 space-y-6 pb-20">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {["All", "Live", "Tutorials", "Showcase", "Devlogs"].map((tag, i) => (
            <button 
              key={tag}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                i === 0 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted/50 hover:bg-muted border border-transparent hover:border-border"
              )}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="grid gap-6">
          {VIDEOS.map((video) => (
            <div key={video.id} className="group cursor-pointer">
              <div className="relative aspect-video rounded-xl overflow-hidden mb-3 border border-border/50 bg-black/50">
                <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-background/20 backdrop-blur-sm flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 text-white fill-white ml-1" />
                  </div>
                </div>
                <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded font-mono">
                  {video.duration}
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg shrink-0">
                  {video.creator[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold leading-tight mb-1 group-hover:text-primary transition-colors line-clamp-2">
                    {video.title}
                  </h3>
                  <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-x-2">
                    <span className="hover:text-foreground">{video.creator}</span>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
                    <span>{video.views} views</span>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
                    <span>{video.time}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
