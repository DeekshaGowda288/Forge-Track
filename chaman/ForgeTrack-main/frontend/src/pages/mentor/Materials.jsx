import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Filter, MonitorPlay, FileText, Link as LinkIcon, Book, Trash2, Layers, Calendar, ChevronDown } from 'lucide-react';
import Modal from '../../components/common/Modal';

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');
  const [months, setMonths] = useState([]);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Form State
  const [formSession, setFormSession] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState('slides');
  const [formUrl, setFormUrl] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formError, setFormError] = useState('');

  // Delete State
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      // Fetch all sessions for the dropdown
      const { data: sessionData } = await supabase
        .from('sessions')
        .select('*')
        .order('date', { ascending: false });
      
      setSessions(sessionData || []);

      // Extract unique months for filter
      if (sessionData) {
        const uniqueMonths = [...new Set(sessionData.map(s => s.month_number))].sort((a,b)=>a-b);
        setMonths(uniqueMonths);
      }

      // Fetch materials joined with sessions
      const { data: materialData } = await supabase
        .from('materials')
        .select('*, sessions(topic, date, month_number)')
        .order('created_at', { ascending: false });

      setMaterials(materialData || []);
    } catch (err) {
      console.error("Error fetching materials", err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    setFormError('');
    
    // URL Validation
    try {
      new URL(formUrl);
    } catch (_) {
      setFormError("Please enter a valid URL (e.g. https://google.com)");
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('materials')
        .insert([{
          session_id: formSession,
          title: formTitle,
          type: formType,
          url: formUrl,
          description: formDesc
        }])
        .select('*, sessions(topic, date, month_number)')
        .single();

      if (error) throw error;
      
      // Update local state to reflect instantly
      setMaterials([data, ...materials]);
      setShowModal(false);
      
      // Reset form
      setFormSession('');
      setFormTitle('');
      setFormUrl('');
      setFormDesc('');
      setFormType('slides');
      
    } catch (err) {
      setFormError(err.message || 'Failed to add material');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      const { error } = await supabase
        .from('materials')
        .delete()
        .eq('id', deletingId);

      if (error) throw error;
      setMaterials(materials.filter(m => m.id !== deletingId));
      setDeletingId(null);
    } catch (err) {
      alert("Failed to delete material: " + err.message);
    }
  };

  const getIconForType = (type) => {
    switch(type) {
      case 'slides': return <MonitorPlay size={16} />;
      case 'recording': return <MonitorPlay size={16} />;
      case 'document': return <FileText size={16} />;
      default: return <LinkIcon size={16} />;
    }
  };

  // Group filtered materials by session
  const filtered = materials.filter(m => {
    const matchSearch = m.title.toLowerCase().includes(search.toLowerCase()) || 
                        m.sessions?.topic.toLowerCase().includes(search.toLowerCase());
    const matchMonth = monthFilter === 'all' || m.sessions?.month_number.toString() === monthFilter;
    return matchSearch && matchMonth;
  });

  const grouped = filtered.reduce((acc, curr) => {
    const sessionId = curr.session_id;
    if (!acc[sessionId]) {
      acc[sessionId] = {
        session: curr.sessions,
        materials: []
      };
    }
    acc[sessionId].materials.push(curr);
    return acc;
  }, {});

  const sortedGroups = Object.values(grouped).sort((a, b) => new Date(b.session?.date) - new Date(a.session?.date));

  return (
    <div className="max-w-[1600px] mx-auto space-y-12 animate-in fade-in duration-1000 pb-20 relative">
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
            <Book size={12} fill="currentColor" />
            Archive Management Protocol
          </motion.div>
          <h1 className="super-title text-text-primary leading-[1.1]">
            Asset <span className="text-primary-indigo">Registry.</span>
          </h1>
          <p className="text-xl text-text-secondary max-w-xl font-medium leading-relaxed opacity-80">
            Maintain high-fidelity learning resources and synchronize intellectual capital across the program.
          </p>
        </div>

        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary h-20 px-12 text-lg flex items-center gap-4 shadow-premium"
        >
          <Plus size={28} /> Provision Asset
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row items-center gap-6">
        <div className="relative group flex-1 w-full">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-tertiary group-focus-within:text-primary-indigo transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search by intelligence node or asset title..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-black/5 rounded-[28px] pl-14 pr-6 h-20 text-sm font-black text-text-primary placeholder:text-text-tertiary focus:border-primary-indigo focus:shadow-premium outline-none transition-all shadow-sm"
          />
        </div>
        <div className="relative group w-full lg:w-80">
          <select 
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="w-full bg-white border border-black/5 rounded-[28px] pl-12 pr-12 h-20 text-sm font-black text-text-primary focus:border-primary-indigo outline-none appearance-none transition-all cursor-pointer shadow-sm"
          >
            <option value="all">Full Registry Scope</option>
            {months.map(m => (
              <option key={m} value={m}>Module Node 0{m}</option>
            ))}
          </select>
          <Filter className="absolute left-5 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" size={18} />
          <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" size={16} />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="card-plate h-80 animate-pulse"></div>
          ))}
        </div>
      ) : sortedGroups.length === 0 ? (
        <div className="py-32 flex flex-col items-center justify-center text-center space-y-10 bg-white/50 backdrop-blur-xl border-4 border-dashed border-black/5 rounded-[64px]">
          <div className="w-32 h-32 bg-white rounded-[48px] flex items-center justify-center text-text-tertiary shadow-2xl">
            <Layers size={64} className="opacity-10" />
          </div>
          <div className="space-y-4">
            <h3 className="text-4xl font-black text-text-primary tracking-tight">Archive Empty</h3>
            <p className="text-xl text-text-secondary font-medium max-w-sm mx-auto opacity-60">Try adjusting your filters to locate existing intelligence nodes.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {sortedGroups.map((group, idx) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={idx} 
              className="card-plate group !p-0 overflow-hidden flex flex-col hover:border-primary-indigo transition-all duration-500"
            >
              <div className="p-10 pb-8 bg-gradient-to-br from-white to-black/[0.02] relative overflow-hidden">
                <div className="absolute top-[-20px] right-[-20px] w-40 h-40 bg-primary-indigo/5 rounded-full blur-3xl group-hover:bg-primary-indigo/10 transition-all duration-700"></div>
                
                <div className="flex items-center justify-between mb-10 relative z-10">
                  <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl text-[10px] font-black text-primary-indigo uppercase tracking-widest shadow-sm border border-black/5">
                    <Calendar size={14} />
                    {new Date(group.session?.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase()}
                  </div>
                  <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] bg-text-primary px-3 py-2 rounded-xl">
                    NODE-{group.session?.month_number}
                  </span>
                </div>

                <h3 className="text-3xl font-black text-text-primary mb-2 line-clamp-2 min-h-[84px] leading-tight tracking-tighter group-hover:text-primary-indigo transition-colors relative z-10">
                  {group.session?.topic}
                </h3>
              </div>
              
              <div className="flex-1 p-8 space-y-4 bg-white/50 backdrop-blur-md border-t border-black/5">
                {group.materials.map(m => (
                  <div key={m.id} className="relative group/item">
                    <motion.a 
                      whileHover={{ scale: 1.02, x: 8 }}
                      href={m.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center gap-5 p-5 bg-white border border-transparent hover:border-primary-indigo/30 rounded-[28px] transition-all shadow-sm hover:shadow-xl"
                    >
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all group-hover/item:scale-110 ${
                        m.type === 'recording' ? 'bg-danger/5 text-danger' : 
                        m.type === 'slides' ? 'bg-accent/5 text-accent' : 
                        'bg-primary-indigo/5 text-primary-indigo'
                      }`}>
                        {getIconForType(m.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-black text-text-primary truncate group-hover/item:text-primary-indigo transition-colors">{m.title}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest mt-1.5 opacity-60">{m.type}</p>
                      </div>
                    </motion.a>
                    <button 
                      onClick={() => setDeletingId(m.id)}
                      className="absolute -right-3 -top-3 w-10 h-10 bg-white text-text-tertiary hover:text-danger hover:scale-110 rounded-full flex items-center justify-center transition-all opacity-0 group-hover/item:opacity-100 shadow-premium z-20"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal 
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Asset Decommission"
        message="Are you sure you want to permanently remove this asset from the registry? This action is irreversible."
        confirmText="Confirm Deletion"
        type="danger"
      />

      {/* Add Modal Overhaul */}
      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-void/60 backdrop-blur-xl p-8"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="card-plate max-w-2xl w-full !p-12 shadow-[0_80px_160px_rgba(0,0,0,0.2)]"
            >
              <div className="flex items-center gap-4 mb-12">
                <div className="w-14 h-14 bg-primary-indigo/10 rounded-2xl flex items-center justify-center text-primary-indigo">
                  <Plus size={32} />
                </div>
                <div>
                  <h3 className="text-3xl font-black text-text-primary tracking-tighter">Provision New Asset</h3>
                  <p className="text-sm text-text-tertiary font-bold uppercase tracking-widest">Protocol-Level Integration</p>
                </div>
              </div>
              
              <form onSubmit={handleAddMaterial} className="space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-text-tertiary uppercase tracking-widest ml-1">Target Intelligence Node</label>
                    <select required value={formSession} onChange={e=>setFormSession(e.target.value)} className="w-full bg-black/5 border border-transparent rounded-2xl px-6 h-16 text-sm font-black text-text-primary focus:bg-white focus:border-primary-indigo transition-all outline-none">
                      <option value="" disabled>Select target session</option>
                      {sessions.map(s => (
                        <option key={s.id} value={s.id}>{new Date(s.date).toLocaleDateString()} - {s.topic}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-text-tertiary uppercase tracking-widest ml-1">Asset Category</label>
                    <select value={formType} onChange={e=>setFormType(e.target.value)} className="w-full bg-black/5 border border-transparent rounded-2xl px-6 h-16 text-sm font-black text-text-primary focus:bg-white focus:border-primary-indigo transition-all outline-none">
                      <option value="slides">Visual Deck (Slides)</option>
                      <option value="recording">Session Stream (Recording)</option>
                      <option value="document">Technical Specs (Document)</option>
                      <option value="link">External Gateway (Link)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-text-tertiary uppercase tracking-widest ml-1">Asset Identifier (Title)</label>
                  <input required type="text" value={formTitle} onChange={e=>setFormTitle(e.target.value)} placeholder="e.g. Transformers Architecture Deep Dive" className="w-full bg-black/5 border border-transparent rounded-2xl px-6 h-16 text-sm font-black text-text-primary focus:bg-white focus:border-primary-indigo transition-all outline-none" />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-text-tertiary uppercase tracking-widest ml-1">Resource Gateway (URL)</label>
                  <input required type="url" value={formUrl} onChange={e=>setFormUrl(e.target.value)} placeholder="https://resource-endpoint.xyz/asset" className="w-full bg-black/5 border border-transparent rounded-2xl px-6 h-16 text-sm font-black text-text-primary focus:bg-white focus:border-primary-indigo transition-all outline-none" />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-text-tertiary uppercase tracking-widest ml-1">Brief Description (Optional)</label>
                  <input type="text" value={formDesc} onChange={e=>setFormDesc(e.target.value)} placeholder="Metadata context..." className="w-full bg-black/5 border border-transparent rounded-2xl px-6 h-16 text-sm font-black text-text-primary focus:bg-white focus:border-primary-indigo transition-all outline-none" />
                </div>

                {formError && (
                  <p className="text-danger text-xs font-black uppercase tracking-widest bg-danger/5 p-4 rounded-xl border border-danger/10">{formError}</p>
                )}

                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-6 rounded-[28px] text-xs font-black uppercase tracking-widest text-text-tertiary hover:bg-black/5 transition-all">
                    Abort
                  </button>
                  <button disabled={saving} type="submit" className="flex-[2] py-6 rounded-[28px] text-xs font-black uppercase tracking-widest bg-primary-indigo text-white shadow-premium hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50">
                    {saving ? 'Syncing...' : 'Confirm Provisioning'}
                  </button>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
