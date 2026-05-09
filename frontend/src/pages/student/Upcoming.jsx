import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Calendar, Clock, MapPin, ChevronRight, Info, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Upcoming() {
  const navigate = useNavigate();
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [pastSessions, setPastSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data: upcoming } = await supabase.from('sessions').select('*').gte('date', today).order('date', { ascending: true }).limit(5);
      const { data: past } = await supabase.from('sessions').select('*').lt('date', today).order('date', { ascending: false }).limit(3);

      setUpcomingSessions(upcoming || []);
      setPastSessions(past || []);
    } catch (err) {
      console.error("Error fetching sessions:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-64 card-plate"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="h-96 card-plate"></div>
          <div className="h-96 card-plate"></div>
        </div>
      </div>
    );
  }

  const nextSession = upcomingSessions[0];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Hero Section - Next Session */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary-hover to-primary-indigo rounded-3xl blur-[40px] opacity-20 group-hover:opacity-40 transition duration-1000"></div>
        <div className="relative card-plate shadow-2xl overflow-hidden border border-border-default bg-bg-main/60 backdrop-blur-3xl">
          
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Sparkles size={160} className="text-primary-indigo" />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 relative z-10">
            <div className="space-y-6 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-indigo/10 border border-primary-indigo/20 text-primary-indigo text-[10px] font-black uppercase tracking-[0.2em] shadow-inner shadow-primary-indigo/10">
                <div className="w-1.5 h-1.5 rounded-full bg-primary-indigo animate-pulse"></div>
                Next Scheduled Target
              </div>
              
              {nextSession ? (
                <>
                  <h1 className="text-4xl md:text-5xl text-text-primary font-black tracking-tight leading-tight">
                    {nextSession.topic}
                  </h1>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 flex flex-col items-center justify-center bg-white/5 border border-border-subtle rounded-2xl text-text-secondary group-hover:text-primary-indigo group-hover:bg-primary-indigo/10 transition-all shadow-inner">
                        <Calendar size={20} />
                      </div>
                      <div>
                        <p className="text-[9px] text-text-tertiary uppercase font-black tracking-[0.2em] mb-1">Date Target</p>
                        <p className="text-sm font-bold text-text-primary truncate">
                          {new Date(nextSession.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 flex flex-col items-center justify-center bg-white/5 border border-border-subtle rounded-2xl text-text-secondary group-hover:text-primary-indigo group-hover:bg-primary-indigo/10 transition-all shadow-inner">
                        <Clock size={20} />
                      </div>
                      <div>
                        <p className="text-[9px] text-text-tertiary uppercase font-black tracking-[0.2em] mb-1">Duration</p>
                        <p className="text-sm font-bold text-text-primary truncate">{nextSession.duration_hours || '2'} Hours</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 flex flex-col items-center justify-center bg-white/5 border border-border-subtle rounded-2xl text-text-secondary group-hover:text-primary-indigo group-hover:bg-primary-indigo/10 transition-all shadow-inner">
                        <MapPin size={20} />
                      </div>
                      <div>
                        <p className="text-[9px] text-text-tertiary uppercase font-black tracking-[0.2em] mb-1">Protocol</p>
                        <p className="text-sm font-bold text-text-primary capitalize truncate">{nextSession.session_type || 'Offline'}</p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-20 flex flex-col items-center justify-center text-center space-y-8 animate-in zoom-in duration-1000">
                  <div className="relative">
                    <div className="absolute -inset-4 bg-primary-indigo/20 rounded-full blur-2xl animate-pulse"></div>
                    <div className="w-24 h-24 bg-white/[0.02] rounded-3xl flex items-center justify-center border border-border-default relative shadow-inner">
                      <Sparkles size={40} className="text-text-tertiary opacity-40" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h2 className="text-3xl text-text-primary font-black">All Targets Acquired</h2>
                    <p className="text-lg text-text-tertiary max-w-md mx-auto">
                      No upcoming sessions scheduled yet. Stand by.
                    </p>
                  </div>
                  <button onClick={() => navigate('/me/materials')} className="px-8 py-4 bg-white/5 border border-border-subtle rounded-2xl text-text-primary font-black uppercase text-[10px] tracking-widest hover:bg-white/10 hover:border-text-secondary shadow-lg transition-all">
                    Explore Archives
                  </button>
                </div>
              )}
            </div>

            {nextSession && (
              <div className="bg-white/5 border border-border-subtle p-6 rounded-3xl backdrop-blur-xl shadow-inner lg:w-80 relative overflow-hidden">
                <div className="absolute top-0 right-0 border-[20px] border-transparent border-t-primary-indigo/20 border-r-primary-indigo/20"></div>
                <h4 className="text-xs font-black text-text-primary mb-4 flex items-center gap-2 uppercase tracking-widest">
                  <Info size={16} className="text-primary-indigo" /> Transmission Note
                </h4>
                <p className="text-sm text-text-secondary leading-relaxed font-medium">
                  {nextSession.notes || "No specific briefing for this phase. Report to station on time and ensure visual studios are updated."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Timeline of Upcoming */}
        <div className="space-y-6">
          <h3 className="text-xl font-black text-text-primary uppercase tracking-[0.2em] flex items-center gap-3">
             <div className="w-2 h-2 bg-primary-indigo rounded-full shadow-[0_0_8px_rgba(99,102,241,0.8)]"></div>
             Scheduled Pipeline
          </h3>
          
          <div className="space-y-4">
            {upcomingSessions.slice(1).map((s, i) => (
              <div key={s.id} className="group flex items-center gap-6 p-4 bg-white/[0.02] hover:bg-white/5 border border-border-subtle hover:border-primary-indigo/30 rounded-3xl transition-all shadow-inner">
                <div className="w-16 h-16 bg-bg-main rounded-[20px] flex flex-col items-center justify-center text-center border border-border-subtle group-hover:border-primary-indigo transition-colors shadow-inner">
                  <span className="text-[10px] font-black text-text-tertiary uppercase tracking-widest">{new Date(s.date).toLocaleString('en-US', { month: 'short' })}</span>
                  <span className="text-xl font-black text-text-primary">{new Date(s.date).getDate()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-text-primary group-hover:text-primary-indigo transition-colors truncate">{s.topic}</h4>
                  <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-[0.2em] mt-2 flex items-center gap-3">
                    <span className="flex items-center gap-1.5"><Clock size={12} /> {s.duration_hours || '2'}H</span>
                    <span className="flex items-center gap-1.5"><MapPin size={12} /> {(s.session_type || 'offline').substring(0,3)}</span>
                  </p>
                </div>
                <ChevronRight size={20} className="text-text-tertiary group-hover:text-primary-indigo transition-colors" />
              </div>
            ))}
            {upcomingSessions.length <= 1 && (
              <div className="p-8 border border-dashed border-border-subtle rounded-3xl text-center text-text-tertiary font-bold text-sm">
                No future targets queued.
              </div>
            )}
          </div>
        </div>

        {/* Recent Past Context */}
        <div className="space-y-6">
          <h3 className="text-xl font-black text-text-primary uppercase tracking-[0.2em] flex items-center gap-3">
             <div className="w-2 h-2 bg-success rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
             Archived Objectives
          </h3>
          
          <div className="space-y-4">
            {pastSessions.map((s) => (
              <div key={s.id} className="flex items-center gap-6 p-4 bg-bg-main border border-border-subtle rounded-3xl opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all shadow-inner">
                <div className="w-16 h-16 bg-white/[0.02] rounded-[20px] flex flex-col items-center justify-center text-center border border-border-subtle">
                  <span className="text-[10px] font-black text-text-tertiary uppercase tracking-widest">{new Date(s.date).toLocaleString('en-US', { month: 'short' })}</span>
                  <span className="text-xl font-black text-text-tertiary">{new Date(s.date).getDate()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-text-secondary truncate">{s.topic}</h4>
                  <p className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em] mt-2 flex items-center gap-3">
                    <span className="flex items-center gap-1.5"><Clock size={12} /> {s.duration_hours || '2'}H</span>
                    <span className="flex items-center gap-1.5 text-success"><CheckCircle2 size={12} /> Cleared</span>
                  </p>
                </div>
              </div>
            ))}
            {pastSessions.length === 0 && (
              <div className="p-8 border border-border-default rounded-3xl bg-bg-main shadow-inner text-center text-text-tertiary font-bold text-sm">
                Awaiting first clearance.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Program Summary/Status */}
      <div className="card-plate flex flex-col md:flex-row items-center gap-8 shadow-xl">
        <div className="w-20 h-20 bg-primary-indigo/10 rounded-[28px] flex items-center justify-center text-primary-indigo shrink-0 border border-primary-indigo/20 shadow-inner">
          <Calendar size={32} />
        </div>
        <div className="space-y-3 text-center md:text-left flex-1">
          <h4 className="text-2xl font-black text-text-primary tracking-tight">Need to recalibrate?</h4>
          <p className="text-sm text-text-secondary max-w-2xl leading-relaxed font-medium">
            Protocol requires notification 24 hours in advance for planned deviations. Contact command via secure channels.
          </p>
        </div>
        <button className="md:ml-auto w-full md:w-auto px-10 py-5 bg-white/5 border border-border-subtle rounded-2xl text-text-primary font-black uppercase tracking-[0.2em] text-[10px] hover:bg-white/10 hover:border-primary-indigo/30 transition-all shadow-lg hover:shadow-primary-indigo/10">
          View Protocol
        </button>
      </div>

    </div>
  );
}
