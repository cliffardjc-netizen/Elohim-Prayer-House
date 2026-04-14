import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-white py-16 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
        <div className="space-y-4">
          <h2 className="font-serif text-3xl text-gold-300">Elohim Prayer House</h2>
          <p className="text-slate-400 max-w-xs">
            "A House of Prayer for All People." Join us in our spiritual journey and community worship.
          </p>
        </div>
        
        <div className="space-y-6">
          <h3 className="uppercase tracking-widest text-xs font-bold text-gold-500">Contact Us</h3>
          <div className="space-y-4 text-slate-300">
            <div className="flex items-start gap-3">
              <MapPin className="text-gold-500 shrink-0" size={20} />
              <p className="text-sm">1087/2/3, Wawre Layout, Near Jio Tower, Ballarpur, MS 442701</p>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="text-gold-500 shrink-0" size={20} />
              <p className="text-sm">elohimprayerhousebpq@gmail.com</p>
            </div>
            <p className="text-xs text-slate-500 italic pt-2">
              Join our virtual community for online fellowship and prayer.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="uppercase tracking-widest text-xs font-bold text-gold-500">Quick Links</h3>
          <div className="flex flex-col gap-2 text-slate-300 text-sm">
            <Link to="/messages" className="hover:text-gold-200 transition">Daily Messages</Link>
            <Link to="/videos" className="hover:text-gold-200 transition">Sermons</Link>
            <Link to="/announcements" className="hover:text-gold-200 transition">Announcements</Link>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-slate-800 text-center text-slate-500 text-xs">
        <p>© {new Date().getFullYear()} Elohim Prayer House. All rights reserved.</p>
      </div>
    </footer>
  );
}
