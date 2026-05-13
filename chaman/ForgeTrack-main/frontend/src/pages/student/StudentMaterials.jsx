import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  BookOpen, 
  Video, 
  FileText, 
  ExternalLink, 
  LayoutGrid,
  Calendar,
  Layers,
  ChevronDown,
  Zap
} from 'lucide-react';

export default function StudentMaterials() {
  const [sessionsWithMaterials, setSessionsWithMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('all');

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      // Fetch sessions and their materials
      const { data, error } = await supabase
        .from('sessions')
        .select('*, materials(*)')
        .order('date', { ascending: false });

      if (error) throw error;
      
      // Filter out sessions that have no materials
      setSessionsWithMaterials(data?.filter(s => s.materials && s.materials.length > 0) || []);
    } catch (err) {
      console.error("Error fetching materials:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSessions = sessionsWithMaterials.filter(session => {
    const matchesSearch = session.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        session.materials.some(m => m.title.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesMonth = selectedMonth === 'all' || session.month_number.toString() === selectedMonth;
    
    return matchesSearch && matchesMonth;
  });

  const getMaterialIcon = (type) => {
    switch (type) {
      case 'recording': return <Video size={18} className="text-danger" />;
      case 'slides': return <LayoutGrid size={18} className="text-warning" />;
      case 'document': return <FileText size={18} className="text-info" />;
      default: return <ExternalLink size={18} className="text-accent-glow" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-14 bg-surface-raised rounded-xl w-full"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 bg-surface-raised rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-12 pb-20 relative animate-in fade-in duration-1000">
      {/* Background Decor */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary-indigo/10 rounded-full blur-[120px] -z-10 animate-pulse"></div>
      <div className="absolute top-1/2 -right-40 w-80 h-80 bg-accent/5 rounded-full blur-[100px] -z-10"></div>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 pb-12 border-b border-black/5">
        <div className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-primary-indigo/10 border border-primary-indigo/20 rounded-full text-[10px] font-black text-primary-indigo uppercase tracking-widest"
          >
            <BookOpen size={12} fill="currentColor" />
            Knowledge Repository v2.0
          </motion.div>
          <h1 className="super-title text-text-primary leading-[1.1]">
            Class <span className="text-primary-indigo">Assets.</span>
          </h1>
          <p className="text-xl text-text-secondary max-w-xl font-medium leading-relaxed opacity-80">
            Access high-fidelity recordings, technical documentation, and industry-standard blueprints from every session.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="relative group flex-1 min-w-[320px]">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-tertiary group-focus-within:text-primary-indigo transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Filter by intelligence node..."
              className="w-full pl-12 pr-6 py-4 bg-white/80 backdrop-blur-xl border border-white rounded-[24px] text-sm font-black text-text-primary placeholder:text-text-tertiary focus:border-primary-indigo focus:shadow-premium outline-none transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="relative">
            <select 
              className="appearance-none pl-12 pr-12 py-4 bg-white border border-white rounded-[24px] text-sm font-black text-text-primary focus:border-primary-indigo outline-none transition-all cursor-pointer min-w-[200px] shadow-sm"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="all">Program Timeline</option>
              <option value="4">Module 04: Engineering</option>
              <option value="5">Module 05: Deployment</option>
              <option value="6">Module 06: Scaling</option>
            </select>
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" size={18} />
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" size={16} />
          </div>
        </div>
      </div>

      {/* Materials Grid */}
      {filteredSessions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {filteredSessions.map((session, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={session.id} 
              className="card-plate group !p-0 overflow-hidden flex flex-col hover:border-primary-indigo transition-all duration-500"
            >
              <div className="p-10 pb-8 bg-gradient-to-br from-white to-black/[0.02] relative overflow-hidden">
                <div className="absolute top-[-20px] right-[-20px] w-40 h-40 bg-primary-indigo/5 rounded-full blur-3xl group-hover:bg-primary-indigo/10 transition-all duration-700"></div>
                
                <div className="flex items-center justify-between mb-10 relative z-10">
                  <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl text-[10px] font-black text-primary-indigo uppercase tracking-widest shadow-sm border border-black/5">
                    <Calendar size={14} />
                    {new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase()}
                  </div>
                  <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] bg-text-primary px-3 py-2 rounded-xl">
                    NODE-{session.month_number}
                  </span>
                </div>

                <h3 className="text-3xl font-black text-text-primary mb-2 line-clamp-2 min-h-[84px] leading-tight tracking-tighter group-hover:text-primary-indigo transition-colors relative z-10">
                  {session.topic}
                </h3>
              </div>

              <div className="flex-1 p-8 space-y-4 bg-white/50 backdrop-blur-md border-t border-black/5">
                {session.materials.map((m) => (
                  <motion.a 
                    whileHover={{ scale: 1.02, x: 8 }}
                    key={m.id}
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-5 p-5 bg-white border border-transparent hover:border-primary-indigo/30 rounded-[28px] transition-all shadow-sm hover:shadow-xl group/item"
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all group-hover/item:scale-110 ${
                      m.type === 'recording' ? 'bg-danger/5 text-danger' : 
                      m.type === 'slides' ? 'bg-accent/5 text-accent' : 
                      'bg-primary-indigo/5 text-primary-indigo'
                    }`}>
                      {getMaterialIcon(m.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-text-primary truncate group-hover/item:text-primary-indigo transition-colors">{m.title}</p>
                      <p className={`text-[10px] font-black uppercase tracking-widest mt-1.5 opacity-60`}>
                        {m.type}
                      </p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center text-text-tertiary group-hover/item:bg-primary-indigo group-hover/item:text-white transition-all">
                      <ExternalLink size={14} />
                    </div>
                  </motion.a>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-32 flex flex-col items-center justify-center text-center space-y-10 bg-white/50 backdrop-blur-xl border-4 border-dashed border-black/5 rounded-[64px]">
          <div className="w-32 h-32 bg-white rounded-[48px] flex items-center justify-center text-text-tertiary shadow-2xl">
            <Layers size={64} className="opacity-10" />
          </div>
          <div className="space-y-4">
            <h3 className="text-4xl font-black text-text-primary tracking-tight">Zero Matches</h3>
            <p className="text-xl text-text-secondary font-medium max-w-sm mx-auto opacity-60">The intelligence requested is not available in the current archive.</p>
          </div>
          <button 
            onClick={() => {setSearchTerm(''); setSelectedMonth('all');}}
            className="btn-primary px-12"
          >
            Reset Intelligence Grid
          </button>
        </div>
      )}

      {/* Info Card */}
      <div className="card-plate flex flex-col md:flex-row items-center gap-10 !p-10 shadow-premium relative overflow-hidden">
        <div className="absolute right-0 bottom-0 w-80 h-80 bg-accent/5 rounded-full blur-[100px]"></div>
        <div className="w-20 h-20 bg-accent/10 rounded-[28px] flex items-center justify-center text-accent shrink-0 border border-accent/10">
          <BookOpen size={32} />
        </div>
        <div className="space-y-3 text-center md:text-left relative z-10">
          <h4 className="text-2xl font-black text-text-primary tracking-tight">Sync Latency</h4>
          <p className="text-sm text-text-secondary font-medium max-w-2xl leading-relaxed opacity-70">
            All session recordings and documentation nodes are finalized and uploaded within 24 standard hours of operation completion. Historical data is preserved for the entire program duration.
          </p>
        </div>
        <button className="md:ml-auto btn-primary whitespace-nowrap">
          Access Policy
        </button>
      </div>

    </div>
  );
}
