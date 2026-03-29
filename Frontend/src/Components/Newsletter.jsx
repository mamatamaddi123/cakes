import React, { useState } from 'react';
import { Send, Mail, CheckCircle2 } from 'lucide-react';

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <section className="relative py-16 md:py-20 bg-slate-900 overflow-hidden">
      {/* Abstract Animated Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-rose-600/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-rose-900/40 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>
      </div>

      <div className="container mx-auto px-4 max-w-5xl relative z-10 text-center">
        <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom duration-1000">
          <div className="space-y-4">
            <div className="flex items-center gap-3 justify-center">
              <Mail className="w-4 h-4 text-rose-500" />
              <span className="text-rose-500 font-bold text-[10px] uppercase tracking-[0.4em]">Stay Sweet</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-extralight text-white leading-tight tracking-tighter">
              Bake Your <span className="font-normal text-rose-500 italic">Day</span> <br />
              with Sweet Updates.
            </h2>
          </div>

          {subscribed ? (
            <div className="inline-flex items-center gap-4 px-8 py-6 rounded-[2rem] bg-rose-600/20 border border-rose-600/30 text-rose-400 animate-in zoom-in duration-500">
              <CheckCircle2 className="w-6 h-6" />
              <span className="text-lg font-medium">You've been successfully added to our secret bakery list!</span>
            </div>
          ) : (
            <form 
              onSubmit={handleSubmit}
              className="flex flex-col md:flex-row items-center justify-center gap-4 max-w-2xl mx-auto"
            >
              <div className="relative w-full">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-full px-8 py-5 text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500 transition-all duration-300"
                />
              </div>
              <button
                type="submit"
                className="w-full md:w-auto group relative flex items-center justify-center gap-3 bg-rose-600 hover:bg-rose-500 text-white px-10 py-5 rounded-full font-bold text-[11px] uppercase tracking-[0.2em] transition-all duration-300 shadow-2xl shadow-rose-600/20 active:scale-95 shrink-0"
              >
                Join Now
                <Send className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </button>
            </form>
          )}


          <p className="text-slate-500 text-[10px] font-light uppercase tracking-widest">
            No spam, ever. Unsubscribe with a single click at any time.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
