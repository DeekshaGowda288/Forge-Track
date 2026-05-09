import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Calendar as CalendarIcon, MapPin, Users, Settings } from 'lucide-react';

export default function TodaySessionCard() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSession() {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        const { data, error } = await supabase.from('sessions').select('*').eq('date', todayStr).single();

        if (data) {
          setSession(data);
        } else {
          setSession(null);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchSession();
  }, []);

  if (loading) return <div className="card-plate h-full animate-pulse"><div className="h-4 bg-white/5 rounded w-1/2"></div></div>;

  if (!session) {
    return (
      <div className="card-plate h-full flex flex-col items-center justify-center p-8 border-dashed border-2 border-border-default bg-transparent shadow-none">
        <h3 className="text-lg font-bold text-text-primary mb-2">No Sessions Today</h3>
        <button className="mt-4 px-6 py-3 bg-white/5 hover:bg-white/10 rounded-full font-bold text-sm transition-colors border border-border-subtle">
          Schedule Session
        </button>
      </div>
    );
  }

  return (
    <div className="card-plate h-full flex flex-col relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-indigo/5 to-transparent z-0"></div>
      
      <div className="flex justify-between items-start mb-6 z-10">
        <div>
           <p className="text-[10px] font-black uppercase tracking-widest text-text-tertiary mb-2 flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-primary-indigo animate-pulse"></span>
             Live Session
           </p>
           <h2 className="text-3xl font-black text-text-primary tracking-tight leading-tight max-w-[80%]">
             {session.topic || "Morning Sync & Standup"}
           </h2>
        </div>
        <div className="flex gap-2">
           <button className="w-10 h-10 rounded-full bg-white/5 border border-border-subtle flex items-center justify-center text-text-secondary hover:bg-white/10 hover:text-white transition-all shadow-inner">
             <Settings size={16} />
           </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-end z-10 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-border-subtle backdrop-blur-md shadow-inner flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
               <CalendarIcon size={18} className="text-accent" />
             </div>
             <div>
               <p className="text-[10px] uppercase font-black tracking-widest text-text-tertiary">Time</p>
               <p className="text-sm font-bold text-text-primary">10:00 AM</p>
             </div>
          </div>
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-border-subtle backdrop-blur-md shadow-inner flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
               <MapPin size={18} className="text-warning" />
             </div>
             <div>
               <p className="text-[10px] uppercase font-black tracking-widest text-text-tertiary">Location</p>
               <p className="text-sm font-bold text-text-primary">Main Forge</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
