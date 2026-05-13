import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import { Calendar, Clock, Video, Users } from 'lucide-react';

export default function TodaySessionCard() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchTodaySession() {
      // Get today's date in YYYY-MM-DD local time
      const today = new Date().toLocaleDateString('en-CA');
      
      try {
        const { data } = await supabase
          .from('sessions')
          .select('*')
          .eq('date', today)
          .maybeSingle(); // maybeSingle because it might not exist
          
        setSession(data);
      } catch (err) {
        console.error("Error fetching today's session:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTodaySession();
  }, []);

  if (loading) {
    return (
      <div className="card-plate h-full">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 bg-black/5 rounded-xl animate-pulse"></div>
          <div className="h-6 bg-black/5 rounded-lg w-32 animate-pulse"></div>
        </div>
        <div className="space-y-4">
          <div className="h-10 bg-black/5 rounded-xl w-3/4 animate-pulse"></div>
          <div className="h-4 bg-black/5 rounded-lg w-1/2 animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-plate h-full flex flex-col group overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary-indigo/5 rounded-full blur-3xl -z-10 group-hover:bg-primary-indigo/10 transition-all duration-700"></div>
      
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-indigo/10 rounded-2xl flex items-center justify-center text-primary-indigo shadow-inner group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
            <Calendar size={24} />
          </div>
          <div>
            <h2 className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.25em]">
              Primary Objective
            </h2>
            <p className="text-sm font-black text-text-primary tracking-tight">Today's Protocol</p>
          </div>
        </div>
        {session && (
          <span className="px-4 py-1.5 bg-success/10 text-success text-[10px] font-black rounded-xl uppercase tracking-widest border border-success/20">
            Active
          </span>
        )}
      </div>

      {session ? (
        <div className="flex-1 flex flex-col justify-between">
          <div className="space-y-6">
            <h3 className="text-4xl font-black text-text-primary leading-[1.1] tracking-tighter group-hover:text-primary-indigo transition-colors duration-500">
              {session.topic}
            </h3>
            
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-3 px-4 py-2.5 bg-black/5 rounded-2xl text-[11px] font-black text-text-secondary uppercase tracking-widest border border-transparent group-hover:border-black/5 transition-all">
                <Clock size={16} className="text-primary-indigo" />
                <span>{session.duration_hours} Hour Duration</span>
              </div>
              <div className="flex items-center gap-3 px-4 py-2.5 bg-black/5 rounded-2xl text-[11px] font-black text-text-secondary uppercase tracking-widest border border-transparent group-hover:border-black/5 transition-all">
                {session.session_type === 'online' ? <Video size={16} className="text-accent" /> : <Users size={16} className="text-accent" />}
                <span>{session.session_type} Interface</span>
              </div>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/attendance')}
            className="mt-12 h-20 btn-primary w-full text-lg flex items-center justify-center gap-4 group/btn shadow-premium"
          >
            Initiate Session Management
            <Users size={24} className="group-hover/btn:scale-110 transition-transform" />
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-10 bg-black/[0.02] rounded-[40px] border-2 border-dashed border-black/5">
          <div className="w-20 h-20 bg-white rounded-[28px] shadow-2xl flex items-center justify-center text-text-tertiary mb-8 group-hover:scale-110 transition-transform duration-500">
            <Calendar size={40} strokeWidth={1} className="opacity-20" />
          </div>
          <div className="space-y-2 mb-10">
            <p className="text-lg font-black text-text-primary tracking-tight">No Active Protocols</p>
            <p className="text-xs text-text-tertiary font-bold uppercase tracking-widest opacity-60">System Ready for Deployment</p>
          </div>
          <button 
            onClick={() => navigate('/attendance')}
            className="w-full h-16 bg-white text-text-primary border-2 border-black/5 rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-black hover:text-white hover:border-black transition-all shadow-xl active:scale-95"
          >
            Provision Session
          </button>
        </div>
      )}
    </div>
  );
}
