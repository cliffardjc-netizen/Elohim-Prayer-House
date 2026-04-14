import { useEffect, useState } from 'react';
import { db, auth, signInWithGoogle } from '../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Share2, BookOpen, Video, Image as ImageIcon, ArrowRight, Quote } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export default function Home() {
  const [user] = useAuthState(auth);
  const [latestMessage, setLatestMessage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setLatestMessage({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching latest message:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const shareOnWhatsApp = () => {
    if (!latestMessage) return;
    const text = `*Daily Bible Message from Elohim Prayer House*\n\n"${latestMessage.verse}"\n— ${latestMessage.reference}\n\nRead more at: ${window.location.origin}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex flex-col items-center justify-center bg-gradient-to-b from-gold-50 via-white to-[#FCFAF7] px-6 py-20 overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-gold-200/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gold-300/10 rounded-full blur-3xl" />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12 relative z-10"
        >
          <h1 className="text-6xl md:text-8xl font-serif text-gold-950 mb-6 tracking-tight">
            Elohim <span className="text-gold-600 italic">Prayer House</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-500 font-serif italic max-w-2xl mx-auto">
            "A House of Prayer for All People"
          </p>
        </motion.div>
        
        {/* Daily Word Box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="bg-white p-8 md:p-16 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(161,108,44,0.12)] border border-gold-100 max-w-3xl w-full text-center relative group"
        >
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gold-600 text-white px-6 py-2 rounded-full text-xs font-bold uppercase tracking-[0.2em] shadow-lg">
            Daily Bible Message
          </div>
          
          <Quote className="absolute top-10 left-10 text-gold-100 w-16 h-16 -z-0" />
          
          <div className="relative z-10">
            {loading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-8 bg-slate-100 rounded w-3/4 mx-auto" />
                <div className="h-8 bg-slate-100 rounded w-1/2 mx-auto" />
                <div className="h-4 bg-slate-100 rounded w-1/4 mx-auto mt-8" />
              </div>
            ) : (
              <>
                <p className="text-3xl md:text-4xl font-serif italic mb-8 text-slate-800 leading-snug">
                  "{latestMessage?.verse || "The Lord is my shepherd; I shall not want."}"
                </p>
                <p className="text-lg font-bold text-gold-700 mb-10">
                  — {latestMessage?.reference || "Psalm 23:1"}
                </p>
                
                <div className="flex flex-wrap justify-center gap-4">
                  <button
                    onClick={shareOnWhatsApp}
                    className="flex items-center gap-2 bg-[#25D366] text-white px-8 py-3 rounded-full hover:bg-[#128C7E] transition shadow-md hover:shadow-lg active:scale-95"
                  >
                    <Share2 size={20}/> Share on WhatsApp
                  </button>
                  <Link
                    to="/messages"
                    className="flex items-center gap-2 bg-gold-50 text-gold-800 px-8 py-3 rounded-full hover:bg-gold-100 transition font-medium"
                  >
                    Read More <ArrowRight size={20} />
                  </Link>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </section>

      {/* Navigation Cards */}
      <section className="py-32 max-w-7xl mx-auto px-6 w-full">
        <div className="text-center mb-20">
          <h2 className="text-4xl font-serif text-slate-900 mb-4">Explore Our Ministry</h2>
          <div className="w-20 h-1 bg-gold-500 mx-auto rounded-full" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <LinkCard
            icon={<BookOpen size={32} />}
            title="Bible Messages"
            link="/messages"
            desc="Daily spiritual nourishment and reflections from the Word of God."
            color="bg-amber-50"
            iconColor="text-amber-600"
          />
          <LinkCard
            icon={<Video size={32} />}
            title="Watch Sermons"
            link="/videos"
            desc="Experience our worship services and teachings through video."
            color="bg-blue-50"
            iconColor="text-blue-600"
          />
          <LinkCard
            icon={<ImageIcon size={32} />}
            title="Our Gallery"
            link="/gallery"
            desc="A visual journey through our church life and community events."
            color="bg-emerald-50"
            iconColor="text-emerald-600"
          />
        </div>
      </section>

      {/* Welcome Section */}
      <section className="bg-white py-32 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&q=80&w=1000"
              alt="Church Interior"
              className="rounded-[3rem] shadow-2xl z-10 relative"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-gold-200 rounded-[3rem] -z-0" />
          </div>
          
          <div className="space-y-8">
            <h2 className="text-5xl font-serif text-slate-900 leading-tight">
              Welcome to <br />
              <span className="text-gold-600">Elohim Prayer House</span>
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              We are a community of believers dedicated to prayer, worship, and the study of God's Word. 
              Our mission is to provide a sanctuary where everyone can experience the presence of God 
              and find spiritual growth.
            </p>
            {!user && (
              <button
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-2 bg-gold-900 text-white px-10 py-4 rounded-full hover:bg-black transition-all shadow-xl hover:shadow-gold-900/20"
              >
                Join Our Community <ArrowRight size={20} />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function LinkCard({ icon, title, link, desc, color, iconColor }: any) {
  return (
    <Link
      to={link}
      className={`group p-12 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 ${color} hover:-translate-y-2`}
    >
      <div className={`${iconColor} mb-8 group-hover:scale-110 transition-transform duration-500`}>
        {icon}
      </div>
      <h3 className="text-2xl font-serif font-bold mb-4 text-slate-900">{title}</h3>
      <p className="text-slate-600 leading-relaxed mb-6">{desc}</p>
      <div className={`inline-flex items-center gap-2 font-bold text-sm uppercase tracking-widest ${iconColor}`}>
        Explore <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
      </div>
    </Link>
  );
}
