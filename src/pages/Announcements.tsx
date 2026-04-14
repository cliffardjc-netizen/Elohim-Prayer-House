import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, where, Timestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Bell, Calendar, Clock, Info } from 'lucide-react';

export default function Announcements() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Show all announcements, but we could filter for future events if desired
    const q = query(collection(db, 'announcements'), orderBy('eventDate', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAnnouncements(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <header className="text-center mb-20">
          <h1 className="text-5xl font-serif text-gold-950 mb-6">Announcements</h1>
          <p className="text-slate-500 max-w-xl mx-auto">
            Stay updated with our upcoming virtual events, prayer meetings, and community gatherings.
          </p>
        </header>

        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white p-8 rounded-3xl animate-pulse border border-gold-50 h-40" />
            ))}
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gold-200 max-w-2xl mx-auto">
            <Bell className="mx-auto text-gold-200 mb-4" size={48} />
            <p className="text-slate-400">No upcoming announcements at the moment. Check back soon!</p>
          </div>
        ) : (
          <div className="grid gap-8">
            {announcements.map((item, index) => {
              const eventDate = item.eventDate?.toDate();
              const isPast = eventDate < new Date();
              
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-white p-8 md:p-12 rounded-[2.5rem] shadow-sm border border-gold-100 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden ${isPast ? 'opacity-60' : ''}`}
                >
                  {isPast && (
                    <div className="absolute top-4 right-4 bg-slate-100 text-slate-500 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                      Past Event
                    </div>
                  )}
                  
                  <div className="flex flex-col items-center justify-center bg-gold-50 text-gold-700 p-6 rounded-3xl min-w-[120px]">
                    <span className="text-xs font-bold uppercase tracking-widest mb-1">
                      {eventDate?.toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-4xl font-serif font-bold">
                      {eventDate?.toLocaleDateString('en-US', { day: 'numeric' })}
                    </span>
                    <span className="text-xs font-medium mt-1">
                      {eventDate?.toLocaleDateString('en-US', { year: 'numeric' })}
                    </span>
                  </div>

                  <div className="flex-1 space-y-4">
                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Clock size={16} className="text-gold-500" />
                        {eventDate?.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Info size={16} className="text-gold-500" />
                        Virtual Event
                      </div>
                    </div>
                    
                    <h2 className="text-2xl md:text-3xl font-serif font-bold text-slate-900">
                      {item.title}
                    </h2>
                    
                    {item.description && (
                      <p className="text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
