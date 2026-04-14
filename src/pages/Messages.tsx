import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { motion } from 'motion/react';
import { BookOpen, Calendar, Share2 } from 'lucide-react';

export default function Messages() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const shareOnWhatsApp = (msg: any) => {
    const text = `*Daily Bible Message from Elohim Prayer House*\n\n"${msg.verse}"\n— ${msg.reference}\n\nRead more at: ${window.location.origin}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="min-h-screen py-20 px-6">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-20">
          <h1 className="text-5xl font-serif text-gold-950 mb-6">Bible Messages</h1>
          <p className="text-slate-500 max-w-xl mx-auto">
            Daily revelations and spiritual guidance to strengthen your walk with God.
          </p>
        </header>

        {loading ? (
          <div className="space-y-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white p-10 rounded-3xl animate-pulse border border-gold-50">
                <div className="h-6 bg-slate-100 rounded w-3/4 mb-4" />
                <div className="h-6 bg-slate-100 rounded w-1/2 mb-8" />
                <div className="h-4 bg-slate-100 rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gold-200">
            <BookOpen className="mx-auto text-gold-200 mb-4" size={48} />
            <p className="text-slate-400">No messages shared yet. Check back soon!</p>
          </div>
        ) : (
          <div className="space-y-12">
            {messages.map((msg, index) => (
              <motion.article
                key={msg.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-10 md:p-16 rounded-[2.5rem] shadow-sm border border-gold-100 relative overflow-hidden group"
              >
                <div className="absolute top-0 left-0 w-2 h-full bg-gold-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <div className="flex items-center gap-3 text-gold-600 mb-8 text-sm font-bold uppercase tracking-widest">
                  <Calendar size={16} />
                  {msg.createdAt?.toDate().toLocaleDateString('en-US', { 
                    month: 'long', day: 'numeric', year: 'numeric' 
                  })}
                </div>

                <h2 className="text-3xl md:text-4xl font-serif italic text-slate-900 mb-6 leading-relaxed">
                  "{msg.verse}"
                </h2>
                
                <p className="text-xl font-bold text-gold-700 mb-10">
                  — {msg.reference}
                </p>

                {msg.content && (
                  <div className="prose prose-slate max-w-none mb-10 text-slate-600 leading-loose">
                    {msg.content.split('\n').map((para: string, i: number) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                )}

                <div className="pt-8 border-t border-gold-50 flex justify-between items-center">
                  <span className="text-xs font-bold text-gold-400 uppercase tracking-[0.2em]">
                    {msg.language || 'English'}
                  </span>
                  <button
                    onClick={() => shareOnWhatsApp(msg)}
                    className="flex items-center gap-2 text-gold-700 hover:text-gold-900 font-bold transition"
                  >
                    <Share2 size={18} /> Share
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
