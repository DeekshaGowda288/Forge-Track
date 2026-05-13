import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../components/auth/AuthContext';
import { 
  Calendar, 
  Users, 
  AlertTriangle, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Info, 
  Plus, 
  Play, 
  Layers, 
  ShieldCheck, 
  Edit2, 
  Save, 
  X
} from 'lucide-react';
import Modal from '../../components/common/Modal';

export default function MarkAttendance() {
  const [date, setDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [monthlySessions, setMonthlySessions] = useState([]);
  
  // Session creation/edit form state
  const [topic, setTopic] = useState('');
  const [type, setType] = useState('offline');
  const [duration, setDuration] = useState(2.0);
  const [isEditing, setIsEditing] = useState(false);
  const [editTopic, setEditTopic] = useState('');
  const [editType, setEditType] = useState('offline');
  const [editDuration, setEditDuration] = useState(2.0);
  
  // Modals
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDataForDate(date);
  }, [date]);

  useEffect(() => {
    fetchMonthlySessions();
  }, [currentMonth]);

  async function fetchMonthlySessions() {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth() + 1;
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-${new Date(year, month, 0).getDate()}`;

    const { data } = await supabase
      .from('sessions')
      .select('date, id, topic')
      .gte('date', startDate)
      .lte('date', endDate);
    
    setMonthlySessions(data || []);
  }

  async function fetchDataForDate(selectedDate) {
    setLoading(true);
    setSessions([]);
    setSelectedSessionId(null);
    setIsEditing(false);
    
    try {
      const { data: studentData } = await supabase
        .from('students')
        .select('id, name, usn')
        .eq('is_active', true)
        .order('name');
        
      setStudents(studentData || []);
      
      const { data: sessionData } = await supabase
        .from('sessions')
        .select('*')
        .eq('date', selectedDate)
        .order('created_at', { ascending: true });

      if (sessionData && sessionData.length > 0) {
        setSessions(sessionData);
        setSelectedSessionId(sessionData[0].id);
        fetchAttendanceForSession(sessionData[0].id, studentData);
      } else {
        const initialMap = {};
        studentData?.forEach(s => initialMap[s.id] = true); // Default to present for new
        setAttendance(initialMap);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchAttendanceForSession(sessionId, studentData) {
    const { data: attData } = await supabase
      .from('attendance')
      .select('student_id, present')
      .eq('session_id', sessionId);
      
    const newMap = {};
    const existingIds = new Set(attData?.map(a => a.student_id));
    
    studentData.forEach(s => {
      if (existingIds.has(s.id)) {
        newMap[s.id] = attData.find(a => a.student_id === s.id).present;
      } else {
        newMap[s.id] = true; // Default for missing records in existing session
      }
    });
    setAttendance(newMap);
  }

  const handleSessionChange = (id) => {
    setSelectedSessionId(id);
    setIsEditing(false);
    fetchAttendanceForSession(id, students);
  };

  const startEditing = (s) => {
    setEditTopic(s.topic);
    setEditType(s.session_type);
    setEditDuration(s.duration_hours);
    setIsEditing(true);
  };

  const handleUpdateSession = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('sessions')
        .update({
          topic: editTopic,
          session_type: editType,
          duration_hours: editDuration
        })
        .eq('id', selectedSessionId);

      if (error) throw error;
      
      setSessions(prev => prev.map(s => s.id === selectedSessionId ? { ...s, topic: editTopic, session_type: editType, duration_hours: editDuration } : s));
      setIsEditing(false);
      fetchMonthlySessions();
    } catch (err) {
      alert("Failed to update session: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const monthNum = new Date(date).getMonth() + 1;
      const { data, error } = await supabase
        .from('sessions')
        .insert([{
          date,
          topic,
          session_type: type,
          duration_hours: duration,
          month_number: monthNum
        }])
        .select()
        .single();
        
      if (error) throw error;
      setSessions(prev => [...prev, data]);
      setSelectedSessionId(data.id);
      setTopic('');
      fetchMonthlySessions();
    } catch (err) {
      alert("Failed to create session: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const executeSave = async () => {
    setSaving(true);
    setShowConfirmModal(false);
    
    try {
      const records = students.map(s => ({
        student_id: s.id,
        session_id: selectedSessionId,
        present: attendance[s.id] ?? true,
        marked_by: user.display_name
      }));

      const { error } = await supabase
        .from('attendance')
        .upsert(records, { onConflict: 'student_id,session_id' });

      if (error) throw error;
      alert("Attendance saved successfully!");
      navigate('/dashboard');
    } catch (err) {
      alert("Failed to save attendance: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleStudent = (id) => {
    setAttendance(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const setAll = (val) => {
    const newMap = {};
    students.forEach(s => newMap[s.id] = val);
    setAttendance(newMap);
  };

  // Calendar Helpers
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const monthYearString = currentMonth.toLocaleString('default', { month: 'short', year: 'numeric' });

  const currentSession = sessions.find(s => s.id === selectedSessionId);

  return (
    <div className="max-w-[1600px] mx-auto animate-in fade-in duration-1000 pb-20 relative">
      {/* Dynamic Background */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary-indigo/10 rounded-full blur-[120px] -z-10 animate-pulse"></div>
      <div className="absolute top-1/2 -right-40 w-80 h-80 bg-accent/5 rounded-full blur-[100px] -z-10"></div>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
        <div className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-primary-indigo/10 border border-primary-indigo/20 rounded-full text-[10px] font-black text-primary-indigo uppercase tracking-widest"
          >
            <ShieldCheck size={12} fill="currentColor" />
            Integrity Protocol Active
          </motion.div>
          <h1 className="super-title text-text-primary leading-[1.1]">
            Attendance <span className="text-primary-indigo">Console.</span>
          </h1>
          <p className="text-xl text-text-secondary max-w-xl font-medium leading-relaxed opacity-80">
            Synchronize student participation data across the Forge ecosystem with high-fidelity tracking.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left: Controls & Session Creation */}
        <div className="xl:col-span-3 space-y-8">
          <div className="card-plate !p-8">
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-indigo/10 rounded-xl flex items-center justify-center text-primary-indigo">
                  <Calendar size={20} />
                </div>
                <h3 className="text-sm font-black text-text-tertiary uppercase tracking-widest">
                  Timeline
                </h3>
              </div>
              <div className="flex items-center gap-2 bg-black/5 p-1 rounded-xl border border-black/5">
                <button onClick={prevMonth} className="p-1.5 hover:bg-white rounded-lg transition-all shadow-sm"><ChevronLeft size={14} /></button>
                <span className="text-[10px] font-black px-2 min-w-[70px] text-center uppercase tracking-widest">{monthYearString}</span>
                <button onClick={nextMonth} className="p-1.5 hover:bg-white rounded-lg transition-all shadow-sm"><ChevronRight size={14} /></button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
                <div key={idx} className="text-[10px] font-black text-text-tertiary text-center mb-4 uppercase opacity-40">{d}</div>
              ))}
              {Array.from({ length: getFirstDayOfMonth(currentMonth.getFullYear(), currentMonth.getMonth()) }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square"></div>
              ))}
              {Array.from({ length: getDaysInMonth(currentMonth.getFullYear(), currentMonth.getMonth()) }).map((_, i) => {
                const day = i + 1;
                const dStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const hasSession = monthlySessions.some(s => s.date === dStr);
                const isSelected = date === dStr;
                const isToday = new Date().toLocaleDateString('en-CA') === dStr;

                return (
                  <button 
                    key={day}
                    onClick={() => setDate(dStr)}
                    className={`
                      aspect-square rounded-xl border-2 flex flex-col items-center justify-center transition-all relative group overflow-hidden
                      ${isSelected ? 'bg-primary-indigo border-primary-indigo text-white shadow-premium z-10 scale-110' : 
                        hasSession ? 'bg-primary-indigo/5 border-primary-indigo/20 text-primary-indigo font-black' : 
                        'bg-black/[0.02] border-transparent text-text-tertiary hover:bg-white hover:border-black/5'}
                      ${isToday && !isSelected ? 'ring-2 ring-primary-indigo ring-offset-2' : ''}
                    `}
                  >
                    <span className={`text-[13px] ${isSelected || hasSession ? 'font-black' : 'font-medium'}`}>{day}</span>
                    {hasSession && !isSelected && (
                      <div className="absolute bottom-1.5 w-1 h-1 rounded-full bg-primary-indigo"></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Creation Form */}
          <div className="card-plate !p-8 bg-gradient-to-br from-white to-black/[0.02]">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
                <Plus size={20} />
              </div>
              <h3 className="text-sm font-black text-text-tertiary uppercase tracking-widest">
                New Session
              </h3>
            </div>
            <form onSubmit={handleCreateSession} className="space-y-6">
              <div>
                <label className="block text-[10px] text-text-tertiary uppercase font-black mb-2 tracking-widest ml-1">Topic Node</label>
                <input required type="text" value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Enter session topic..." className="w-full bg-white border border-black/5 rounded-2xl px-5 h-[56px] text-sm font-black text-text-primary focus:border-primary-indigo focus:shadow-premium outline-none transition-all shadow-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-text-tertiary uppercase font-black mb-2 tracking-widest ml-1">Protocol</label>
                  <select value={type} onChange={e=>setType(e.target.value)} className="w-full bg-white border border-black/5 rounded-2xl px-4 h-[56px] text-xs font-black text-text-primary outline-none shadow-sm cursor-pointer focus:border-primary-indigo transition-all">
                    <option value="offline">OFFLINE</option>
                    <option value="online">ONLINE</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-text-tertiary uppercase font-black mb-2 tracking-widest ml-1">Magnitude (H)</label>
                  <input required type="number" step="0.5" min="0.5" value={duration} onChange={e=>setDuration(e.target.value)} className="w-full bg-white border border-black/5 rounded-2xl px-4 h-[56px] text-xs font-black text-text-primary outline-none shadow-sm focus:border-primary-indigo transition-all" />
                </div>
              </div>
              <button disabled={saving} type="submit" className="w-full py-5 btn-primary flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest shadow-xl">
                <Play size={16} fill="currentColor" /> Deploy Node
              </button>
            </form>
          </div>
        </div>

        {/* Right: Multi-Session Student Grid */}
        <div className="xl:col-span-9 space-y-8">
          {sessions.length > 0 ? (
            <div className="space-y-8">
              {/* Session Tabs */}
              <div className="flex flex-wrap gap-4 p-2.5 bg-white/40 backdrop-blur-xl border border-white rounded-[32px] w-fit shadow-premium">
                {sessions.map((s, idx) => (
                  <button 
                    key={s.id}
                    onClick={() => handleSessionChange(s.id)}
                    className={`px-8 py-3.5 rounded-[20px] text-xs font-black tracking-widest uppercase transition-all flex items-center gap-3 ${selectedSessionId === s.id ? 'bg-primary-indigo text-white shadow-xl scale-105' : 'text-text-tertiary hover:text-text-primary hover:bg-white shadow-sm'}`}
                  >
                    <Layers size={16} />
                    S-{idx + 1}: {s.topic}
                  </button>
                ))}
              </div>

              {currentSession && (
                <motion.div 
                  key={selectedSessionId}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="card-plate !p-0 overflow-hidden flex flex-col border-none shadow-premium"
                >
                  <div className="p-10 border-b border-black/5 flex flex-col xl:flex-row xl:items-center justify-between gap-10 bg-gradient-to-br from-white to-black/[0.01]">
                    <div className="flex-1">
                      {isEditing ? (
                        <div className="space-y-6">
                          <input 
                            value={editTopic} 
                            onChange={e => setEditTopic(e.target.value)} 
                            className="text-4xl font-black bg-white border-2 border-primary-indigo/30 rounded-[28px] px-8 py-6 w-full outline-none focus:border-primary-indigo shadow-inner"
                          />
                          <div className="flex items-center gap-4">
                            <select value={editType} onChange={e => setEditType(e.target.value)} className="bg-white border border-black/5 rounded-2xl px-6 py-4 text-xs font-black uppercase tracking-widest outline-none shadow-sm">
                              <option value="offline">OFFLINE</option>
                              <option value="online">ONLINE</option>
                            </select>
                            <input 
                              type="number" 
                              step="0.5" 
                              value={editDuration} 
                              onChange={e => setEditDuration(e.target.value)} 
                              className="bg-white border border-black/5 rounded-2xl px-6 py-4 text-xs font-black w-32 outline-none shadow-sm"
                            />
                            <button onClick={handleUpdateSession} className="w-14 h-14 bg-success text-white rounded-2xl flex items-center justify-center hover:scale-105 transition-all shadow-lg"><Save size={20} /></button>
                            <button onClick={() => setIsEditing(false)} className="w-14 h-14 bg-text-tertiary text-white rounded-2xl flex items-center justify-center hover:scale-105 transition-all shadow-lg"><X size={20} /></button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          <div className="flex items-center gap-6">
                            <h2 className="text-5xl font-black text-text-primary tracking-tighter leading-none">{currentSession.topic}</h2>
                            <button onClick={() => startEditing(currentSession)} className="w-12 h-12 bg-black/5 rounded-2xl flex items-center justify-center text-text-tertiary hover:text-primary-indigo hover:bg-primary-indigo/10 transition-all"><Edit2 size={20} /></button>
                          </div>
                          <div className="flex flex-wrap items-center gap-4">
                            <span className="px-5 py-2 bg-primary-indigo text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-primary-indigo/20">{currentSession.session_type} Protocol</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-black/10"></div>
                            <span className="text-xs font-black text-text-tertiary uppercase tracking-widest font-mono bg-black/5 px-4 py-2 rounded-xl border border-black/5">{currentSession.duration_hours}H Load Magnitude</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-black/10"></div>
                            <span className="text-xs font-black text-text-tertiary uppercase tracking-widest font-mono bg-black/5 px-4 py-2 rounded-xl border border-black/5">{new Date(date).toLocaleDateString('en-US', { month: 'long', day: '2-digit' }).toUpperCase()}</span>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-4">
                      <button onClick={() => setAll(true)} className="px-10 py-5 rounded-[28px] text-[10px] font-black uppercase tracking-[0.2em] bg-success text-white hover:scale-105 transition-all shadow-xl shadow-success/20">Mark All Synchronized</button>
                      <button onClick={() => setAll(false)} className="px-10 py-5 rounded-[28px] text-[10px] font-black uppercase tracking-[0.2em] bg-danger text-white hover:scale-105 transition-all shadow-xl shadow-danger/20">Mark All Disconnected</button>
                    </div>
                  </div>

                  <div className="p-12">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8">
                      {students.map(student => (
                        <motion.button 
                          whileHover={{ scale: 1.05, y: -8 }}
                          whileTap={{ scale: 0.95 }}
                          key={student.id} 
                          onClick={() => toggleStudent(student.id)}
                          className={`
                            p-8 rounded-[40px] border-2 transition-all flex flex-col items-center text-center relative overflow-hidden group shadow-lg
                            ${attendance[student.id] 
                              ? 'bg-success border-success/40 text-white shadow-success/20' 
                              : 'bg-danger border-danger/40 text-white shadow-danger/20'}
                          `}
                        >
                          <div className={`w-20 h-20 rounded-[28px] flex items-center justify-center mb-6 transition-all bg-white/20 shadow-inner group-hover:rotate-12`}>
                            <span className="text-3xl font-black tracking-tighter">{student.name.charAt(0)}</span>
                          </div>
                          <p className="text-lg font-black leading-tight tracking-tighter mb-2">{student.name.split(' ')[0]}</p>
                          <p className="text-[10px] font-black opacity-60 font-mono tracking-widest uppercase">{student.usn}</p>
                          
                          {/* Indicator Dot */}
                          <div className={`absolute top-4 right-4 w-3 h-3 rounded-full border-2 border-white ${attendance[student.id] ? 'bg-white animate-pulse' : 'bg-transparent opacity-20'}`}></div>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div className="p-10 border-t border-black/5 bg-gradient-to-r from-white to-black/[0.02] flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                      <div className="w-20 h-20 rounded-full border-8 border-black/5 border-t-success flex items-center justify-center relative">
                         <span className="text-2xl font-black tracking-tighter text-text-primary">{Math.round((Object.values(attendance).filter(Boolean).length / students.length) * 100)}%</span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em]">Sync Status</p>
                        <p className="text-2xl font-black text-text-primary tracking-tighter">
                          <span className="text-success">{Object.values(attendance).filter(Boolean).length}</span> / {students.length} Nodes Online
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={executeSave}
                      disabled={saving}
                      className="btn-primary h-20 px-20 text-lg shadow-premium w-full md:w-auto"
                    >
                      {saving ? 'Synchronizing Archive...' : 'Push to Central Protocol'}
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          ) : (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center text-center p-24 border-4 border-dashed border-black/5 rounded-[80px] bg-white/40 backdrop-blur-xl group">
              <div className="w-40 h-40 rounded-[56px] bg-white border border-black/5 flex items-center justify-center mb-12 shadow-premium text-primary-indigo group-hover:scale-110 transition-all duration-700">
                <Users size={80} className="opacity-20" />
              </div>
              <h3 className="text-4xl font-black text-text-primary mb-6 tracking-tighter leading-none">Console Idle.</h3>
              <p className="text-xl text-text-secondary font-medium max-w-sm mx-auto opacity-60 leading-relaxed">Initialize a date on the timeline or deploy a new session node to begin synchronization.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

