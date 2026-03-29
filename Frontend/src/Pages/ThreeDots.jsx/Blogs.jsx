import { useState, useMemo, useEffect } from 'react';
import { 
  Search, Filter, Calendar, User, Clock, ChevronRight, 
  Cake, Cookie, Wheat, Heart, Share2, BookOpen,
  MessageCircle, ArrowRight, Tag, Check, Star, ShoppingBag,
  Bookmark, Instagram, Facebook, Twitter, Youtube
} from 'lucide-react';

export default function Blogs() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedArticles, setSavedArticles] = useState(new Set());
  const [likedArticles, setLikedArticles] = useState(new Set());

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const blogPosts = [
    {
      id: 1,
      title: "The Science of Sourdough: 48 Hours to Perfection",
      excerpt: "Discover why our long-fermentation process creates the most digestible and flavorful bread you'll ever taste.",
      category: "bakery-secrets",
      tags: ["sourdough", "fermentation", "heritage"],
      author: "Julian Vasmi",
      date: "Oct 15, 2024",
      readTime: "8 min read",
      image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800",
      featured: true
    },
    {
      id: 2,
      title: "Mastering the Art of Macarons: A Baker's Journey",
      excerpt: "From the perfect macronage to the secret of aged egg whites, learn the delicate steps to French perfection.",
      category: "patisserie",
      tags: ["macarons", "french", "dessert"],
      author: "Isabella Rose",
      date: "Oct 10, 2024",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=800",
      featured: true
    },
    {
      id: 3,
      title: "Heritage Grains: Why We Reject Modern Wheat",
      excerpt: "Unpacking the nutritional benefits and complex flavors of ancient grains like Spelt, Einkorn, and Emmer.",
      category: "ingredients",
      tags: ["grains", "health", "sustainability"],
      author: "Marcus Thorne",
      date: "Oct 05, 2024",
      readTime: "10 min read",
      image: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?q=80&w=800",
      content: "At Vasmi Cakes, we believe the foundation of great baking is the grain itself..."
    },
    {
      id: 4,
      title: "Seasonal Fruit: The Star of Our Autumn Tarts",
      excerpt: "How we source the best local pears and apples for our signature seasonal collections.",
      category: "seasonal",
      tags: ["autumn", "fruit", "tarts"],
      author: "Sarah Jenkins",
      date: "Sep 28, 2024",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800",
      content: "Autumn brings a richness to the kitchen that no other season can match..."
    }
  ];

  const categories = [
    { id: 'all', label: 'All Articles', icon: <BookOpen className="w-4 h-4" />, count: blogPosts.length },
    { id: 'bakery-secrets', label: 'Bakery Secrets', icon: <Wheat className="w-4 h-4" />, count: 1 },
    { id: 'patisserie', label: 'Patisserie', icon: <Cake className="w-4 h-4" />, count: 1 },
    { id: 'ingredients', label: 'Pure Ingredients', icon: <Check className="w-4 h-4" />, count: 1 },
    { id: 'seasonal', label: 'Seasonal Magic', icon: <Calendar className="w-4 h-4" />, count: 1 }
  ];

  const popularTags = [
    "sourdough", "organic", "heritage", "pastry", "french",
    "baking-tips", "seasonal", "artisanal", "health"
  ];

  const filteredPosts = useMemo(() => {
    let posts = blogPosts;
    if (activeCategory !== 'all') {
      posts = posts.filter(post => post.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      posts = posts.filter(post => 
        post.title.toLowerCase().includes(query) ||
        post.excerpt.toLowerCase().includes(query) ||
        post.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }
    return posts;
  }, [activeCategory, searchQuery]);

  const toggleSaveArticle = (id) => {
    const newSaved = new Set(savedArticles);
    if (newSaved.has(id)) newSaved.delete(id);
    else newSaved.add(id);
    setSavedArticles(newSaved);
  };

  const toggleLikeArticle = (id) => {
    const newLiked = new Set(likedArticles);
    if (newLiked.has(id)) newLiked.delete(id);
    else newLiked.add(id);
    setLikedArticles(newLiked);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      {/* Editorial Header */}
      <header className="relative pt-24 pb-20 md:pt-32 md:pb-32 overflow-hidden bg-white border-b border-slate-100">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-rose-50 rounded-full blur-[120px] opacity-40 -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom duration-1000">
             <div className="flex items-center justify-center gap-3">
                <div className="w-12 h-[1px] bg-rose-600"></div>
                <span className="text-rose-600 font-bold text-[10px] uppercase tracking-[0.4em]">The Artisan Journal</span>
                <div className="w-12 h-[1px] bg-rose-600"></div>
             </div>
             
             <h1 className="text-4xl md:text-7xl font-extralight text-slate-900 leading-tight tracking-tighter">
               Culinary <span className="font-normal text-rose-600 italic">insights</span> <br />
               from our kitchen vaults.
             </h1>
             
             <div className="max-w-2xl mx-auto relative group mt-12">
               <input
                 type="text"
                 placeholder="Search recipes, crafts, or stories..."
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="w-full py-5 pl-16 pr-6 bg-[#FAF9F6] border border-slate-100 rounded-2xl focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 focus:outline-none transition-all duration-300 text-sm"
               />
               <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 group-focus-within:text-rose-600 transition-colors" />
             </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 max-w-7xl py-16">
        <div className="flex flex-col lg:flex-row gap-16">
          
          {/* Main Feed */}
          <div className="lg:w-2/3 space-y-24">
            
            {/* Featured Section */}
            {activeCategory === 'all' && !searchQuery && (
              <section className="space-y-12">
                <div className="flex items-center justify-between border-b border-slate-100 pb-6">
                   <h2 className="text-2xl font-normal tracking-tight flex items-center gap-3">
                      <Star className="w-6 h-6 text-rose-500 fill-current" />
                      Pinned Creations
                   </h2>
                </div>
                
                <div className="grid md:grid-cols-2 gap-10">
                  {blogPosts.filter(p => p.featured).map(post => (
                    <article key={post.id} className="group space-y-6">
                      <div className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-slate-200/50">
                        <img src={post.image} alt={post.title} className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110" />
                        <div className="absolute top-6 left-6 flex gap-2">
                           <span className="px-4 py-2 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-widest text-[#1B1E2B]">
                              {post.category}
                           </span>
                        </div>
                        <button 
                          onClick={() => toggleSaveArticle(post.id)}
                          className={`absolute top-6 right-6 p-4 rounded-2xl backdrop-blur-md transition-all ${savedArticles.has(post.id) ? 'bg-rose-600 text-white' : 'bg-white/90 text-slate-300 hover:text-rose-600'}`}
                        >
                           <Bookmark className={`w-4 h-4 ${savedArticles.has(post.id) ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <div className="space-y-4 px-2">
                         <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <span className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> {post.date}</span>
                            <span className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> {post.readTime}</span>
                         </div>
                         <h3 className="text-3xl font-normal leading-tight text-slate-900 group-hover:text-rose-600 transition-colors tracking-tight">
                            {post.title}
                         </h3>
                         <p className="text-slate-500 font-light leading-relaxed line-clamp-2">
                            {post.excerpt}
                         </p>
                         <button className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-slate-900 group-hover:text-rose-600 transition-colors">
                            Read Journal <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
                         </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* General Feed */}
            <section className="space-y-12">
               <div className="flex items-center justify-between border-b border-slate-100 pb-6">
                  <h2 className="text-2xl font-normal tracking-tight flex items-center gap-3">
                     <BookOpen className="w-6 h-6 text-rose-500" />
                     The Collection
                  </h2>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                     {filteredPosts.length} Articles
                  </span>
               </div>

               <div className="space-y-16">
                  {filteredPosts.map(post => (
                    <article key={post.id} className="group flex flex-col md:flex-row gap-10 items-start">
                       <div className="w-full md:w-64 aspect-square rounded-[2rem] overflow-hidden shadow-xl shrink-0">
                          <img src={post.image} alt={post.title} className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110" />
                       </div>
                       <div className="flex-1 space-y-4 py-2">
                          <div className="flex items-center gap-4">
                             <span className="px-3 py-1 bg-rose-50 text-rose-600 text-[10px] font-bold uppercase tracking-widest rounded-full">
                                {post.category}
                             </span>
                             <span className="text-[10px] text-slate-300 font-medium">{post.date}</span>
                          </div>
                          <h3 className="text-2xl md:text-3xl font-normal text-slate-900 group-hover:text-rose-600 transition-colors tracking-tighter leading-tight">
                             {post.title}
                          </h3>
                          <p className="text-slate-500 font-light leading-relaxed line-clamp-2 italic">
                             "{post.excerpt}"
                          </p>
                          <div className="flex items-center gap-6 pt-4 border-t border-slate-50">
                             <button 
                               onClick={() => toggleLikeArticle(post.id)}
                               className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest ${likedArticles.has(post.id) ? 'text-rose-600' : 'text-slate-400 hover:text-rose-600'}`}
                             >
                                <Heart className={`w-3.5 h-3.5 ${likedArticles.has(post.id) ? 'fill-current' : ''}`} /> 
                                {likedArticles.has(post.id) ? 'Admired' : 'Admire'}
                             </button>
                             <button className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-rose-600">
                                <Share2 className="w-3.5 h-3.5" /> Share
                             </button>
                             <button className="ml-auto flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#1B1E2B] group-hover:text-rose-600">
                                Reveal More <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                             </button>
                          </div>
                       </div>
                    </article>
                  ))}
               </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="lg:w-1/3 space-y-12">
            
            {/* Category Filter */}
            <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50">
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em] mb-8">Curate Feed</h3>
               <div className="space-y-2">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 ${
                        activeCategory === cat.id ? 'bg-[#1B1E2B] text-white shadow-xl' : 'hover:bg-rose-50 text-slate-600'
                      }`}
                    >
                       <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest">
                          {cat.icon} {cat.label}
                       </div>
                       <span className={`text-[10px] font-black ${activeCategory === cat.id ? 'text-rose-500' : 'text-slate-300'}`}>
                          {cat.count}
                       </span>
                    </button>
                  ))}
               </div>
            </div>

            {/* Popular Tags */}
            <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50">
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em] mb-8">Discover Topics</h3>
               <div className="flex flex-wrap gap-3">
                  {popularTags.map(tag => (
                    <button 
                      key={tag}
                      onClick={() => setSearchQuery(tag)}
                      className="px-5 py-2.5 bg-[#FAF9F6] border border-slate-100 rounded-xl text-[10px] font-bold text-slate-500 uppercase tracking-widest hover:border-rose-300 hover:text-rose-600 transition-all"
                    >
                       #{tag}
                    </button>
                  ))}
               </div>
            </div>

            {/* Newsletter */}
            <div className="bg-[#1B1E2B] rounded-[3rem] p-10 text-white relative overflow-hidden group shadow-2xl">
               <div className="absolute top-0 right-0 w-48 h-48 bg-rose-600/10 rounded-full blur-[80px]"></div>
               <div className="relative z-10 space-y-6">
                  <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-rose-500">
                     <Wheat className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-normal tracking-tight">Secrets from the oven.</h3>
                  <p className="text-slate-400 text-sm font-light leading-relaxed">
                     Join our secret journal for weekly baking science, heritage recipes, and artisan stories.
                  </p>
                  <div className="space-y-4">
                     <input type="email" placeholder="Your humble email..." className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-rose-500 transition-colors" />
                     <button className="w-full bg-rose-600 py-4 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-rose-500 transition-all shadow-lg active:scale-95">
                        Enroll in Journal
                     </button>
                  </div>
                  <div className="flex justify-center gap-6 pt-6 opacity-30">
                     <Instagram className="w-5 h-5" /> <Facebook className="w-4 h-4" /> <Twitter className="w-4 h-4" />
                  </div>
               </div>
            </div>

          </div>
        </div>
      </main>

      {/* Subtle Bottom Accent */}
      <div className="py-24 flex flex-col items-center gap-6 opacity-20">
         <div className="w-px h-32 bg-gradient-to-b from-rose-600 to-transparent"></div>
         <span className="text-[8px] font-bold uppercase tracking-[1em] ml-2 text-slate-900">End of Volume I</span>
      </div>
    </div>
  );
}
