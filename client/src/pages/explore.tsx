import { Layout } from "@/components/layout";
import { Search, Compass, Users, Hash, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

const FEATURED = [
  {
    id: "pixel",
    name: "Pixel Art",
    desc: "Low-res masterpieces and sprite work.",
    image: "/assets/pixel-cover.png",
    members: "12.4k",
    trending: true
  },
  {
    id: "shader",
    name: "Shader Dev",
    desc: "GLSL wizardry and math art.",
    image: "/assets/shader-cover.png",
    members: "8.2k",
    trending: true
  },
  {
    id: "cozy",
    name: "Cozy UI",
    desc: "Soft interfaces and warm gradients.",
    image: "/assets/cozy-cover.png",
    members: "15.1k",
    trending: false
  }
];

const CATEGORIES = [
  { icon: "🎨", name: "Visual Arts" },
  { icon: "💻", name: "Dev & Code" },
  { icon: "🎵", name: "Audio" },
  { icon: "📝", name: "Writing" },
  { icon: "🎮", name: "Game Dev" },
  { icon: "🌱", name: "Gardening" },
];

export default function Explore() {
  return (
    <Layout>
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border/50 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search neighborhoods, people, or tags..." 
            className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
          />
        </div>
      </header>

      <div className="p-4 space-y-8 pb-20">
        {/* Featured Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Compass className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-display font-bold">Featured Neighborhoods</h2>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED.map((hood) => (
              <Link key={hood.id} href={`/neighborhood/${hood.id}`}>
                <div 
                  className="group relative h-48 rounded-2xl overflow-hidden border border-border/50 cursor-pointer shadow-sm hover:shadow-md transition-all"
                >
                  <img 
                    src={hood.image} 
                    alt={hood.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col justify-end">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-display font-bold text-white mb-1 group-hover:text-primary transition-colors">{hood.name}</h3>
                        <p className="text-white/80 text-sm max-w-[80%]">{hood.desc}</p>
                      </div>
                      {hood.trending && (
                        <div className="bg-primary/20 backdrop-blur-md border border-primary/30 text-primary-foreground px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" /> Trending
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Categories Grid */}
        <section>
          <h2 className="text-lg font-display font-bold mb-4">Browse by Vibe</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {CATEGORIES.map((cat) => (
              <button 
                key={cat.name}
                className="flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-card/50 hover:bg-card hover:border-primary/30 transition-all text-left group"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform block">{cat.icon}</span>
                <span className="font-medium text-sm">{cat.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Trending Tags */}
        <section>
           <h2 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
             <Hash className="w-4 h-4" /> Global Tags
           </h2>
           <div className="flex flex-wrap gap-2">
             {["#gamedev", "#pixelart", "#cozyvibes", "#rustlang", "#web3", "#lofi", "#mechanicalkeyboards"].map(tag => (
               <span key={tag} className="px-3 py-1.5 bg-muted/50 hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary/20 rounded-lg text-sm transition-colors cursor-pointer font-mono">
                 {tag}
               </span>
             ))}
           </div>
        </section>
      </div>
    </Layout>
  );
}
