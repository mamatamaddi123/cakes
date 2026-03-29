import React, { useState, useMemo } from 'react';
import { ChevronDown, Leaf, Sprout, Trees, BookOpen, Search, Sparkles, HelpCircle, MoveRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const FAQS = () => {
  const [openIndex, setOpenIndex] = useState(null);
  const [activeCategory, setActiveCategory] = useState(0);
  const [search, setSearch] = useState('');

  const faqs = [
    {
      category: "Organic Farming",
      icon: <Leaf className="w-5 h-5" />,
      questions: [
        {
          q: "What are the benefits of organic farming over conventional farming?",
          a: "Organic farming improves soil health, increases biodiversity, reduces pollution from chemical runoff, produces more nutritious food, and supports sustainable ecosystems. It eliminates harmful pesticides and fertilizers while promoting natural pest control methods."
        },
        {
          q: "What are the essential requirements for starting an organic farm?",
          a: "You need healthy soil (preferably tested), organic seeds, natural fertilizers (compost, manure), water management system, crop rotation plan, natural pest control methods, and organic certification documentation. Most importantly, patience and commitment to sustainable practices."
        },
        {
          q: "How long does it take to convert conventional land to organic?",
          a: "The conversion period typically takes 3-4 years. During this time, no synthetic chemicals can be used. The soil needs time to detoxify and rebuild natural microbial life. Year 1 focuses on soil improvement, year 2 on pest management, and years 3-4 on establishing full organic systems."
        }
      ]
    },
    {
      category: "Seasonal Planting",
      icon: <Sprout className="w-5 h-5" />,
      questions: [
        {
          q: "What are the best seasons for planting different organic crops?",
          a: "Cool season crops (lettuce, spinach, carrots) thrive in spring and fall. Warm season crops (tomatoes, peppers, cucumbers) do best in summer. Tropical plants need consistent warmth. Always check your local growing zone and microclimate for precise timing."
        },
        {
          q: "Why is crop rotation important in organic farming?",
          a: "Crop rotation prevents soil nutrient depletion, breaks pest cycles, reduces disease buildup, improves soil structure, and enhances biodiversity. It ensures sustainable land use and maintains long-term soil fertility without chemical inputs."
        },
        {
          q: "Can I practice organic farming in small urban spaces?",
          a: "Absolutely! Container gardening, vertical farming, balcony gardens, and community plots are excellent for urban organic farming. Focus on high-yield crops like herbs, microgreens, tomatoes, and peppers. Even windowsills can support small herb gardens."
        }
      ]
    },
    {
      category: "Natural Pest Control",
      icon: <Trees className="w-5 h-5" />,
      questions: [
        {
          q: "What are effective natural pest control methods?",
          a: "Companion planting, beneficial insects (ladybugs, praying mantis), neem oil spray, diatomaceous earth, garlic/chili sprays, and physical barriers. Encourage predator insects by planting flowers that attract them, and maintain healthy soil to grow strong, pest-resistant plants."
        },
        {
          q: "Why is companion planting beneficial in organic gardens?",
          a: "Companion planting uses natural plant relationships to repel pests, attract beneficial insects, improve pollination, provide shade/support, and enhance soil nutrients. For example, marigolds repel nematodes, basil improves tomato flavor and repels flies, and beans fix nitrogen for neighboring plants."
        },
        {
          q: "How can I identify beneficial vs harmful insects?",
          a: "Beneficial insects include ladybugs (eat aphids), lacewings (eat many pests), praying mantis (general predators), and bees (pollinators). Harmful insects often cause visible damage: aphids (clustered small bugs), caterpillars (eat leaves), and whiteflies (tiny white flying insects). Learn to identify local insect populations."
        }
      ]
    },
    {
      category: "Sustainable Practices",
      icon: <BookOpen className="w-5 h-5" />,
      questions: [
        {
          q: "What is the importance of composting in organic farming?",
          a: "Composting recycles organic waste into nutrient-rich soil amendment. It improves soil structure, increases water retention, provides slow-release nutrients, enhances microbial activity, and reduces landfill waste. It's the foundation of sustainable soil management."
        },
        {
          q: "How can I conserve water in my organic garden?",
          a: "Use mulch to retain moisture, install drip irrigation, collect rainwater, water in early morning, group plants by water needs, and choose drought-resistant varieties. Improving soil organic matter also increases water retention significantly."
        },
        {
          q: "What are permaculture principles in organic farming?",
          a: "Permaculture emphasizes observing and mimicking natural ecosystems. Key principles include: care for the earth, care for people, fair share, catch and store energy, obtain a yield, use renewable resources, produce no waste, design from patterns to details, integrate rather than segregate, use small slow solutions, value diversity, and use edges creatively."
        }
      ]
    }
  ];

  // Filtered questions based on search
  const filteredFaqs = useMemo(() => {
    if (!search.trim()) return faqs;
    return faqs.map(cat => ({
      ...cat,
      questions: cat.questions.filter(faq =>
        faq.q.toLowerCase().includes(search.toLowerCase()) ||
        faq.a.toLowerCase().includes(search.toLowerCase())
      )
    })).filter(cat => cat.questions.length > 0);
  }, [search, faqs]);

  const toggleFAQ = (categoryIndex, questionIndex) => {
    const index = `${categoryIndex}-${questionIndex}`;
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Editorial Header */}
      <header className="relative py-24 md:py-32 overflow-hidden border-b border-slate-100">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-green-50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/3"></div>
        
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="flex flex-col items-center text-center space-y-8 animate-in fade-in slide-in-from-bottom duration-1000">
             <div className="flex items-center gap-3">
                <div className="w-12 h-[1px] bg-green-600"></div>
                <span className="text-green-600 font-bold text-[10px] uppercase tracking-[0.4em]">Knowledge Base</span>
             </div>
             
             <h1 className="text-5xl md:text-8xl font-extralight text-slate-900 tracking-tighter leading-[0.9]">
               Organic <br />
               <span className="font-normal text-green-600 italic">Conversations</span>
             </h1>
             
             <p className="text-slate-500 font-light text-xl max-w-2xl leading-relaxed">
               Expert insights on sustainable protocols, seasonal transitions, and the biological foundations of our harvest.
             </p>

             <div className="relative w-full max-w-xl group mt-8">
               <div className="flex h-16 bg-slate-50 border border-slate-100 rounded-[2rem] overflow-hidden focus-within:border-green-600 focus-within:ring-4 focus-within:ring-green-600/5 transition-all duration-500">
                 <div className="flex items-center pl-6">
                   <Search className="w-5 h-5 text-slate-300 group-focus-within:text-green-600 transition-colors" />
                 </div>
                 <input
                   type="text"
                   placeholder="Search our wisdom repository..."
                   value={search}
                   onChange={e => setSearch(e.target.value)}
                   className="flex-1 bg-transparent px-6 py-2 text-slate-600 placeholder:text-slate-300 focus:outline-none"
                 />
               </div>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 max-w-5xl py-24">
        
        {/* Category Navigation - Subtle & Sophisticated */}
        {!search.trim() && (
          <div className="flex flex-wrap gap-4 justify-center mb-24 animate-in fade-in duration-700">
            {faqs.map((cat, idx) => (
              <button
                key={cat.category}
                onClick={() => { setActiveCategory(idx); setOpenIndex(null); }}
                className={`group px-8 py-3.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all duration-500 border ${
                  activeCategory === idx 
                    ? "bg-slate-900 text-white border-slate-900 shadow-2xl shadow-slate-900/20 translate-y-[-2px]" 
                    : "bg-white text-slate-400 border-slate-100 hover:border-slate-300 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`transition-colors ${activeCategory === idx ? "text-green-400" : "text-slate-300 group-hover:text-green-600"}`}>
                    {cat.icon}
                  </span>
                  {cat.category}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Questions Grid */}
        <div className="space-y-32">
          {(search.trim() ? filteredFaqs : [faqs[activeCategory]]).map((category, categoryIndex) => (
            <div key={category.category} className="animate-in fade-in slide-in-from-bottom duration-1000">
              
              {/* Category Header */}
              {(search.trim() || filteredFaqs.length > 1) && (
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
                   <div className="space-y-4">
                      <div className="flex items-center gap-2 text-green-600">
                         {category.icon}
                         <span className="text-[10px] font-bold uppercase tracking-[0.4em]">Subject Domain</span>
                      </div>
                      <h2 className="text-4xl font-normal text-slate-900 tracking-tight">{category.category}</h2>
                   </div>
                   <div className="w-32 h-[1px] bg-slate-100 hidden md:block mb-4"></div>
                </div>
              )}

              {/* Accordion Items */}
              <div className="space-y-6">
                {category.questions.map((faq, questionIndex) => {
                  const isOpen = openIndex === `${category.category}-${questionIndex}`;
                  return (
                    <div
                      key={questionIndex}
                      className={`group border border-slate-100 rounded-[2.5rem] transition-all duration-700 ${
                        isOpen ? "bg-slate-50 border-green-100 shadow-2xl shadow-green-900/5" : "bg-white hover:border-slate-200"
                      }`}
                    >
                      <button
                        className="w-full text-left p-8 md:p-10 flex items-center justify-between gap-8 focus:outline-none"
                        onClick={() => toggleFAQ(category.category, questionIndex)}
                      >
                        <div className="flex gap-6 items-start">
                           <span className={`text-lg font-bold tracking-tighter pt-1 transition-colors ${isOpen ? "text-green-600" : "text-slate-200"}`}>
                              {(questionIndex + 1).toString().padStart(2, '0')}
                           </span>
                           <span className="text-xl md:text-2xl font-normal text-slate-900 tracking-tight leading-tight">
                             {faq.q}
                           </span>
                        </div>
                        <div className={`w-12 h-12 rounded-full border border-slate-100 flex items-center justify-center transition-all duration-700 ${
                          isOpen ? "bg-green-600 border-green-600 text-white rotate-180" : "text-slate-400 group-hover:border-slate-300"
                        }`}>
                          <ChevronDown className="w-5 h-5" />
                        </div>
                      </button>
                      
                      <div
                        className={`overflow-hidden transition-all duration-700 ${isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}
                      >
                        <div className="px-10 md:px-24 pb-12">
                          <div className="h-[1px] w-12 bg-green-200 mb-8"></div>
                          <p className="text-lg text-slate-500 font-light leading-relaxed max-w-3xl">
                            {faq.a}
                          </p>
                          
                          <div className="flex items-center gap-4 mt-12 pt-12 border-t border-slate-100 opacity-60">
                             <Sparkles className="w-4 h-4 text-green-600" />
                             <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Verified biological Protocol</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {category.questions.length === 0 && (
                  <div className="py-24 text-center space-y-4">
                     <HelpCircle className="w-12 h-12 text-slate-100 mx-auto" />
                     <p className="text-slate-400 font-light text-lg italic">No inquiries matched your criteria.</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Global CTA - Final Inquiries */}
        <div className="mt-48 pt-24 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-16 animate-in fade-in slide-in-from-bottom duration-1000">
           <div className="space-y-6 text-center md:text-left">
              <h3 className="text-4xl md:text-6xl font-extralight text-slate-900 tracking-tighter">
                Deeper <span className="font-normal text-green-600 italic">Curiosity?</span>
              </h3>
              <p className="text-slate-500 font-light text-xl max-w-lg">
                Our resident agronomists are available for direct consultation on specialized harvesting protocols.
              </p>
           </div>
           
           <div className="flex flex-col sm:flex-row gap-6 w-full md:w-auto">
              <button className="group relative flex items-center gap-6 bg-slate-900 px-12 py-6 rounded-[2rem] text-white overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-slate-900/30 active:scale-95">
                <div className="absolute inset-0 bg-green-600 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                <span className="relative z-10 text-[11px] font-bold uppercase tracking-[0.3em]">Direct Message</span>
                <MoveRight className="relative z-10 w-5 h-5 group-hover:translate-x-2 transition-transform duration-500" />
              </button>
              
              <Link
                to="/contact"
                className="flex items-center justify-center gap-4 px-12 py-6 rounded-[2rem] border border-slate-100 text-slate-600 text-[11px] font-bold uppercase tracking-widest hover:bg-slate-50 transition-colors"
              >
                Inquire via Email
              </Link>
           </div>
        </div>
      </main>

      {/* Subtle Bottom Accent */}
      <div className="py-16 flex justify-center opacity-10">
         <div className="w-px h-24 bg-gradient-to-b from-green-600 to-transparent"></div>
      </div>
    </div>
  );
};

export default FAQS;
