import { useState, useEffect } from 'react';
import { auth, db, signInWithGoogle } from '../lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { getYouTubeID } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, LayoutDashboard, BookOpen, Video, Image as ImageIcon, LogIn, AlertCircle, Bell } from 'lucide-react';

export default function Admin() {
  const [user, loadingAuth] = useAuthState(auth);
  const [activeTab, setActiveTab] = useState('message');
  const [messages, setMessages] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    if (!user) return;

    const unsubMessages = onSnapshot(query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(10)), (s) => {
      setMessages(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubVideos = onSnapshot(query(collection(db, 'videos'), orderBy('createdAt', 'desc'), limit(10)), (s) => {
      setVideos(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubGallery = onSnapshot(query(collection(db, 'gallery'), orderBy('createdAt', 'desc'), limit(10)), (s) => {
      setGallery(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubAnnouncements = onSnapshot(query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(10)), (s) => {
      setAnnouncements(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubMessages();
      unsubVideos();
      unsubGallery();
      unsubAnnouncements();
    };
  }, [user]);

  const showStatus = (type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 5000);
  };

  const postMessage = async (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    try {
      await addDoc(collection(db, 'messages'), {
        verse: formData.get('verse'),
        reference: formData.get('reference'),
        content: formData.get('content'),
        language: formData.get('language'),
        createdAt: serverTimestamp()
      });
      showStatus('success', 'Message published successfully!');
      e.target.reset();
    } catch (err) {
      showStatus('error', 'Failed to publish message. Check permissions.');
    }
  };

  const postVideo = async (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const url = formData.get('url') as string;
    const videoId = getYouTubeID(url);

    if (!videoId) {
      showStatus('error', 'Invalid YouTube URL');
      return;
    }

    try {
      await addDoc(collection(db, 'videos'), {
        title: formData.get('title'),
        youtubeUrl: url,
        videoId: videoId,
        createdAt: serverTimestamp()
      });
      showStatus('success', 'Video added successfully!');
      e.target.reset();
    } catch (err) {
      showStatus('error', 'Failed to add video.');
    }
  };

  const postGallery = async (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    try {
      await addDoc(collection(db, 'gallery'), {
        imageUrl: formData.get('url'),
        caption: formData.get('caption'),
        createdAt: serverTimestamp()
      });
      showStatus('success', 'Image added to gallery!');
      e.target.reset();
    } catch (err) {
      showStatus('error', 'Failed to add image.');
    }
  };

  const postAnnouncement = async (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    try {
      await addDoc(collection(db, 'announcements'), {
        title: formData.get('title'),
        description: formData.get('description'),
        eventDate: Timestamp.fromDate(new Date(formData.get('date') as string)),
        createdAt: serverTimestamp()
      });
      showStatus('success', 'Announcement published!');
      e.target.reset();
    } catch (err) {
      showStatus('error', 'Failed to publish announcement.');
    }
  };

  const deleteItem = async (coll: string, id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await deleteDoc(doc(db, coll, id));
      showStatus('success', 'Item deleted.');
    } catch (err) {
      showStatus('error', 'Failed to delete item.');
    }
  };

  if (loadingAuth) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white p-12 rounded-[3rem] shadow-2xl border border-gold-100 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-gold-50 rounded-full flex items-center justify-center mx-auto mb-8 text-gold-600">
            <LogIn size={40} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-slate-900 mb-4">Admin Access</h1>
          <p className="text-slate-500 mb-10">Please sign in with an authorized account to manage the church content.</p>
          <button
            onClick={signInWithGoogle}
            className="w-full bg-gold-900 text-white py-4 rounded-full font-bold hover:bg-black transition shadow-lg"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-20 px-6 bg-gold-50/30">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-serif font-bold text-slate-900 flex items-center gap-3">
              <LayoutDashboard className="text-gold-600" /> Admin Dashboard
            </h1>
            <p className="text-slate-500 mt-2">Welcome back, {user.displayName}</p>
          </div>
          
          <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gold-100">
            {[
              { id: 'message', icon: <BookOpen size={18} />, label: 'Messages' },
              { id: 'video', icon: <Video size={18} />, label: 'Videos' },
              { id: 'gallery', icon: <ImageIcon size={18} />, label: 'Gallery' },
              { id: 'announcement', icon: <Bell size={18} />, label: 'Events' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-gold-600 text-white shadow-md' 
                    : 'text-slate-500 hover:bg-gold-50'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {status && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`mb-8 p-4 rounded-2xl flex items-center gap-3 border ${
                status.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                  : 'bg-red-50 border-red-100 text-red-800'
              }`}
            >
              <AlertCircle size={20} />
              <p className="font-medium">{status.message}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Form Column */}
          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gold-100 sticky top-32">
              <h2 className="text-2xl font-serif font-bold mb-8 flex items-center gap-2">
                <Plus className="text-gold-600" /> Add New {activeTab === 'message' ? 'Message' : activeTab === 'video' ? 'Video' : activeTab === 'gallery' ? 'Image' : 'Event'}
              </h2>

              {activeTab === 'message' && (
                <form onSubmit={postMessage} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Bible Verse</label>
                    <textarea name="verse" placeholder="Enter verse text..." className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none h-32" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Reference</label>
                    <input name="reference" placeholder="e.g. John 3:16" className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Reflections (Optional)</label>
                    <textarea name="content" placeholder="Enter notes..." className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none h-32" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Language</label>
                    <select name="language" className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none">
                      <option value="English">English</option>
                      <option value="Hindi">Hindi</option>
                      <option value="Marathi">Marathi</option>
                    </select>
                  </div>
                  <button className="w-full bg-gold-700 text-white py-4 rounded-2xl font-bold hover:bg-gold-800 transition shadow-lg">Publish Message</button>
                </form>
              )}

              {activeTab === 'video' && (
                <form onSubmit={postVideo} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Sermon Title</label>
                    <input name="title" placeholder="Enter title..." className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">YouTube URL</label>
                    <input name="url" placeholder="https://youtube.com/watch?v=..." className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none" required />
                  </div>
                  <button className="w-full bg-gold-700 text-white py-4 rounded-2xl font-bold hover:bg-gold-800 transition shadow-lg">Add Video</button>
                </form>
              )}

              {activeTab === 'gallery' && (
                <form onSubmit={postGallery} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Image URL</label>
                    <input name="url" placeholder="https://..." className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Caption (Optional)</label>
                    <input name="caption" placeholder="Enter caption..." className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none" />
                  </div>
                  <button className="w-full bg-gold-700 text-white py-4 rounded-2xl font-bold hover:bg-gold-800 transition shadow-lg">Add to Gallery</button>
                </form>
              )}

              {activeTab === 'announcement' && (
                <form onSubmit={postAnnouncement} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Event Title</label>
                    <input name="title" placeholder="Enter title..." className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Event Date & Time</label>
                    <input name="date" type="datetime-local" className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Description</label>
                    <textarea name="description" placeholder="Enter details..." className="w-full p-4 bg-gold-50/50 border border-gold-100 rounded-2xl focus:ring-2 focus:ring-gold-500 outline-none h-32" />
                  </div>
                  <button className="w-full bg-gold-700 text-white py-4 rounded-2xl font-bold hover:bg-gold-800 transition shadow-lg">Publish Event</button>
                </form>
              )}
            </div>
          </div>

          {/* List Column */}
          <div className="lg:col-span-2">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gold-100">
              <h2 className="text-2xl font-serif font-bold mb-8">Recent {activeTab === 'message' ? 'Messages' : activeTab === 'video' ? 'Videos' : 'Images'}</h2>
              
              <div className="space-y-4">
                {activeTab === 'message' && messages.map(msg => (
                  <div key={msg.id} className="flex items-center justify-between p-6 bg-gold-50/30 rounded-2xl border border-gold-50 group">
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="font-serif italic text-slate-800 truncate">"{msg.verse}"</p>
                      <p className="text-xs font-bold text-gold-600 mt-1">{msg.reference}</p>
                    </div>
                    <button onClick={() => deleteItem('messages', msg.id)} className="p-3 text-slate-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}

                {activeTab === 'video' && videos.map(vid => (
                  <div key={vid.id} className="flex items-center justify-between p-6 bg-gold-50/30 rounded-2xl border border-gold-50 group">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <img src={`https://img.youtube.com/vi/${vid.videoId}/default.jpg`} className="w-20 h-12 object-cover rounded-lg" />
                      <div className="min-w-0 pr-4">
                        <p className="font-bold text-slate-800 truncate">{vid.title}</p>
                        <p className="text-xs text-slate-400 truncate">{vid.youtubeUrl}</p>
                      </div>
                    </div>
                    <button onClick={() => deleteItem('videos', vid.id)} className="p-3 text-slate-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}

                {activeTab === 'gallery' && gallery.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-6 bg-gold-50/30 rounded-2xl border border-gold-50 group">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <img src={item.imageUrl} className="w-16 h-16 object-cover rounded-xl" />
                      <div className="min-w-0 pr-4">
                        <p className="font-medium text-slate-800 truncate">{item.caption || 'No caption'}</p>
                        <p className="text-xs text-slate-400 truncate">{item.imageUrl}</p>
                      </div>
                    </div>
                    <button onClick={() => deleteItem('gallery', item.id)} className="p-3 text-slate-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}

                {activeTab === 'announcement' && announcements.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-6 bg-gold-50/30 rounded-2xl border border-gold-50 group">
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="font-bold text-slate-800 truncate">{item.title}</p>
                      <p className="text-xs text-gold-600 mt-1">
                        {item.eventDate?.toDate().toLocaleString()}
                      </p>
                    </div>
                    <button onClick={() => deleteItem('announcements', item.id)} className="p-3 text-slate-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}

                {(activeTab === 'message' ? messages : activeTab === 'video' ? videos : activeTab === 'gallery' ? gallery : announcements).length === 0 && (
                  <div className="text-center py-12 text-slate-400 italic">No items found.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
