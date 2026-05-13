import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  BookOpen, 
  ChevronRight,
  Info,
  Layers,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'framer-motion';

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

      // 1. Fetch upcoming sessions
      const { data: upcoming } = await supabase
        .from('sessions')
        .select('*')
        .gte('date', today)
        .order('date', { ascending: true })
        .limit(5);

      // 2. Fetch recent past sessions
      const { data: past } = await supabase
        .from('sessions')
        .select('*')
        .lt('date', today)
        .order('date', { ascending: false })
        .limit(3);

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
        <div className="h-64 bg-surface-raised rounded-2xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="h-96 bg-surface-raised rounded-2xl"></div>
          <div className="h-96 bg-surface-raised rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const nextSession = upcomingSessions[0];

  return (
    <div className="max-w-[1600px] mx-auto space-y-12 pb-20 relative animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Decorative Elements */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent/10 rounded-full blur-[120px] -z-10"></div>
      <div className="absolute top-1/2 -left-40 w-80 h-80 bg-primary-indigo/5 rounded-full blur-[100px] -z-10"></div>

      <div className="space-y-4">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/20 rounded-full text-[10px] font-black text-accent uppercase tracking-widest"
        >
          <Sparkles size={12} fill="currentColor" />
          Schedule Synchronized
        </motion.div>
        <h1 className="super-title text-text-primary leading-[1.1]">
          Upcoming <span className="text-accent">Operations.</span>
        </h1>
        <p className="text-xl text-text-secondary max-w-xl font-medium leading-relaxed opacity-80">
          Stay ahead of the curve. Preview upcoming sessions and review recently completed nodes.
        </p>
      </div>
      
      {/* Hero Section - Next Session */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary-indigo to-accent rounded-[40px] blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
        <div className="relative bg-white/80 backdrop-blur-xl border border-white/50 rounded-[40px] p-10 lg:p-16 shadow-premium overflow-hidden">
          
          <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
            <Sparkles size={180} className="text-accent" />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16 relative z-10">
            <div className="space-y-10 max-w-3xl">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-primary-indigo/10 border border-primary-indigo/20 text-primary-indigo text-xs font-black uppercase tracking-widest">
                <div className="w-2 h-2 rounded-full bg-primary-indigo animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                Next Active Node
              </div>
              
              {nextSession ? (
                <>
                  <h2 className="text-5xl md:text-6xl font-black text-text-primary leading-tight tracking-tighter">
                    {nextSession.topic}
                  </h2>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-black/5 rounded-2xl flex items-center justify-center text-text-primary shadow-sm">
                        <Calendar size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] text-text-tertiary uppercase font-black tracking-widest mb-1">Temporal Data</p>
                        <p className="text-sm font-black text-text-primary">
                          {new Date(nextSession.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-black/5 rounded-2xl flex items-center justify-center text-text-primary shadow-sm">
                        <Clock size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] text-text-tertiary uppercase font-black tracking-widest mb-1">Duration</p>
                        <p className="text-sm font-black text-text-primary">{nextSession.duration_hours} Standard Hours</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-black/5 rounded-2xl flex items-center justify-center text-text-primary shadow-sm">
                        <MapPin size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] text-text-tertiary uppercase font-black tracking-widest mb-1">Connection Type</p>
                        <p className="text-sm font-black text-text-primary capitalize">{nextSession.session_type}</p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-16 text-center lg:text-left space-y-8">
                  <h2 className="text-4xl font-black text-text-primary tracking-tight">The pipeline is clear.</h2>
                  <p className="text-lg text-text-secondary font-medium max-w-md opacity-60">
                    No upcoming sessions scheduled. Use this latency to optimize your current knowledge base.
                  </p>
                  <button 
                    onClick={() => navigate('/me/materials')}
                    className="btn-primary"
                  >
                    Explore Archive
                  </button>
                </div>
              )}
            </div>

            {nextSession && (
              <div className="bg-gradient-to-br from-white to-black/[0.02] border border-white p-8 rounded-[32px] shadow-xl backdrop-blur-md lg:w-96 ring-1 ring-black/5">
                <h4 className="text-[10px] font-black text-primary-indigo uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <Info size={16} /> Mentor Intelligence
                </h4>
                <p className="text-sm text-text-secondary leading-relaxed font-bold italic opacity-80">
                  "{nextSession.notes || "Prepare your terminal for intense algorithmic exploration. High focus required."}"
                </p>
                <div className="mt-8 pt-8 border-t border-black/5 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-black/5 shadow-sm"></div>
                    ))}
                  </div>
                  <span className="text-[10px] font-black text-text-tertiary uppercase tracking-widest">+24 attending</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Pipeline Section */}
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-indigo/10 rounded-xl flex items-center justify-center text-primary-indigo">
              <Layers size={20} />
            </div>
            <h3 className="text-xl font-black text-text-primary tracking-tight">Scheduled Pipeline</h3>
          </div>
          
          <div className="space-y-4">
            {upcomingSessions.slice(1).map((s, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                key={s.id} 
                className="group flex items-center gap-6 p-6 bg-white/40 hover:bg-white border border-white/60 hover:border-primary-indigo/30 rounded-3xl transition-all shadow-sm hover:shadow-xl hover:-translate-y-1"
              >
                <div className="w-16 h-16 bg-black/5 rounded-2xl flex flex-col items-center justify-center text-center border border-black/5 group-hover:bg-primary-indigo/5 transition-all">
                  <span className="text-[10px] font-black text-text-tertiary uppercase tracking-widest">{new Date(s.date).toLocaleString('en-US', { month: 'short' })}</span>
                  <span className="text-xl font-black text-text-primary">{new Date(s.date).getDate()}</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-black text-text-primary tracking-tight group-hover:text-primary-indigo transition-colors">{s.topic}</h4>
                  <p className="text-[10px] text-text-tertiary font-black uppercase tracking-[0.2em] mt-1.5 flex items-center gap-4">
                    <span className="flex items-center gap-1.5"><Clock size={12} /> {s.duration_hours}H Load</span>
                    <span className="w-1 h-1 rounded-full bg-text-tertiary opacity-30"></span>
                    <span className="flex items-center gap-1.5 capitalize"><MapPin size={12} /> {s.session_type}</span>
                  </p>
                </div>
                <div className="w-10 h-10 bg-black/5 rounded-full flex items-center justify-center text-text-tertiary group-hover:bg-primary-indigo group-hover:text-white transition-all">
                  <ChevronRight size={20} />
                </div>
              </motion.div>
            ))}
            {upcomingSessions.length <= 1 && (
              <div className="p-12 border border-dashed border-black/10 rounded-[32px] text-center text-text-tertiary font-black uppercase tracking-[0.2em] opacity-40">
                End of Queue
              </div>
            )}
          </div>
        </div>

        {/* History Section */}
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-success/10 rounded-xl flex items-center justify-center text-success">
              <CheckCircle2 size={20} />
            </div>
            <h3 className="text-xl font-black text-text-primary tracking-tight">Last Completed</h3>
          </div>
          
          <div className="space-y-4">
            {pastSessions.map((s, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                key={s.id} 
                className="flex items-center gap-6 p-6 bg-black/[0.02] border border-black/5 rounded-3xl opacity-60 grayscale hover:grayscale-0 hover:opacity-100 hover:bg-white transition-all hover:shadow-lg"
              >
                <div className="w-16 h-16 bg-white rounded-2xl flex flex-col items-center justify-center text-center border border-black/5 shadow-sm">
                  <span className="text-[10px] font-black text-text-tertiary uppercase tracking-widest">{new Date(s.date).toLocaleString('en-US', { month: 'short' })}</span>
                  <span className="text-xl font-black text-text-tertiary">{new Date(s.date).getDate()}</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-black text-text-secondary tracking-tight">{s.topic}</h4>
                  <p className="text-[10px] text-text-tertiary font-black uppercase tracking-[0.2em] mt-1.5 flex items-center gap-4">
                    <span className="flex items-center gap-1.5"><Clock size={12} /> {s.duration_hours}H Load</span>
                    <span className="w-1 h-1 rounded-full bg-text-tertiary opacity-30"></span>
                    <span className="flex items-center gap-1.5 text-success"><CheckCircle2 size={12} /> Sync Complete</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>

      {/* Policy Card */}
      <div className="card-plate flex flex-col md:flex-row items-center gap-10 !p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-primary-indigo/5 rounded-full blur-[80px]"></div>
        <div className="w-24 h-24 bg-primary-indigo/10 rounded-[32px] flex items-center justify-center text-primary-indigo shrink-0 shadow-sm border border-primary-indigo/10">
          <Calendar size={40} />
        </div>
        <div className="space-y-3 text-center md:text-left relative z-10">
          <h4 className="text-2xl font-black text-text-primary tracking-tight">Need to reschedule?</h4>
          <p className="text-sm text-text-secondary font-medium max-w-2xl leading-relaxed opacity-70">
            Node synchronization policy requires notification 24 hours in advance for planned downtime. Contact your primary mentor if you cannot maintain connection for a scheduled session.
          </p>
        </div>
        <button className="md:ml-auto btn-primary whitespace-nowrap">
          View Protocol
        </button>
      </div>
  );
}
