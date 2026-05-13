import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { Search, Flame, Award, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

export default function StudentHistory() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    async function fetchStudents() {
      const { data } = await supabase
        .from('students')
        .select('*')
        .order('name');
      setStudents(data || []);
      setLoading(false);
    }
    fetchStudents();
  }, []);

  useEffect(() => {
    if (!selectedStudent) return;
    async function fetchHistory() {
      const { data } = await supabase
        .from('attendance')
        .select(`
          present,
          marked_at,
          sessions (
            id, date, topic, duration_hours, session_type
          )
        `)
        .eq('student_id', selectedStudent.id)
        .order('sessions(date)', { ascending: true });
        
      if (data) {
        const sorted = data.sort((a, b) => new Date(a.sessions?.date) - new Date(b.sessions?.date));
        setAttendanceData(sorted);
      } else {
        setAttendanceData([]);
      }
    }
    fetchHistory();
  }, [selectedStudent]);

  const filteredStudents = search.trim() === '' 
    ? [] 
    : students.filter(s => 
        s.name.toLowerCase().includes(search.toLowerCase()) || 
        s.usn.toLowerCase().includes(search.toLowerCase())
      ).slice(0, 5);

  const handleSelect = (s) => {
    setSelectedStudent(s);
    setSearch('');
  };

  const stats = useMemo(() => {
    if (!attendanceData.length) return { present: 0, total: 0, percent: 0, currentStreak: 0, maxStreak: 0 };
    
    let present = 0;
    let currentStreak = 0;
    let maxStreak = 0;
    let tempStreak = 0;

    attendanceData.forEach(row => {
      if (row.present) {
        present++;
        tempStreak++;
        if (tempStreak > maxStreak) maxStreak = tempStreak;
        currentStreak = tempStreak;
      } else {
        tempStreak = 0;
        currentStreak = 0;
      }
    });

    const total = attendanceData.length;
    const percent = Math.round((present / total) * 100);

    return { present, total, percent, currentStreak, maxStreak };
  }, [attendanceData]);

  const getPercentColor = (percent) => {
    if (percent >= 75) return 'text-success bg-success-bg border-success-border';
    if (percent >= 60) return 'text-warning bg-warning-bg border-warning-border';
    return 'text-danger bg-danger-bg border-danger-border';
  };

  // Calendar Helpers
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const monthYearString = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="max-w-[1600px] mx-auto space-y-12 animate-in fade-in duration-1000 pb-20 relative">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-indigo/5 rounded-full blur-[120px] -z-10 animate-pulse"></div>
      
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 pb-12 border-b border-black/5">
        <div className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-primary-indigo/10 border border-primary-indigo/20 rounded-full text-[10px] font-black text-primary-indigo uppercase tracking-widest"
          >
            <Search size={12} fill="currentColor" />
            Operator Intelligence Console
          </motion.div>
          <h1 className="super-title text-text-primary leading-[1.1]">
            Personnel <span className="text-primary-indigo">Analytics.</span>
          </h1>
          <p className="text-xl text-text-secondary max-w-xl font-medium leading-relaxed opacity-80">
            Deep-dive into individual performance metrics and participation timelines.
          </p>
        </div>

        {/* Search Bar Overhaul */}
        <div className="w-full lg:w-[500px] relative">
          <div className="relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-text-tertiary group-focus-within:text-primary-indigo transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Locate operator by name or identifier..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-black/5 rounded-[32px] pl-16 pr-6 h-20 text-sm font-black text-text-primary placeholder:text-text-tertiary focus:border-primary-indigo focus:shadow-premium outline-none transition-all shadow-sm"
            />
          </div>
          
          {search.trim() !== '' && (
            <div className="absolute top-full left-0 right-0 mt-4 bg-white/90 backdrop-blur-2xl border border-black/5 rounded-[32px] shadow-premium overflow-hidden z-50 animate-in slide-in-from-top-4 duration-300">
              {filteredStudents.length > 0 ? (
                <ul className="p-4 space-y-2">
                  {filteredStudents.map(s => (
                    <li 
                      key={s.id} 
                      onClick={() => handleSelect(s)}
                      className="p-6 hover:bg-primary-indigo hover:text-white rounded-2xl cursor-pointer flex justify-between items-center group transition-all"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-black tracking-tight">{s.name}</p>
                        <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">{s.branch_code}</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold opacity-40 group-hover:opacity-100">{s.usn}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-10 text-text-tertiary text-sm font-black uppercase tracking-widest text-center">No operators detected in registry.</div>
              )}
            </div>
          )}
        </div>
      </div>

      {!selectedStudent && !loading && (
        <div className="py-40 flex flex-col items-center justify-center text-center space-y-10 bg-white/50 backdrop-blur-xl border-4 border-dashed border-black/5 rounded-[64px] animate-in zoom-in-95">
          <div className="w-32 h-32 bg-white rounded-[48px] flex items-center justify-center text-text-tertiary shadow-2xl">
            <Search size={64} className="opacity-10" />
          </div>
          <div className="space-y-4">
            <h3 className="text-4xl font-black text-text-primary tracking-tight">Telemetry Offline</h3>
            <p className="text-xl text-text-secondary font-medium max-w-sm mx-auto opacity-60">Initiate search protocol to bridge personnel data streams.</p>
          </div>
        </div>
      )}

      {selectedStudent && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Card: Profile */}
            <div className="lg:col-span-4 card-plate !p-10 h-fit space-y-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-40 h-40 bg-primary-indigo/5 rounded-full blur-3xl group-hover:bg-primary-indigo/10 transition-all duration-700"></div>
              
              <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-primary-indigo to-accent flex items-center justify-center text-white font-black text-4xl shadow-2xl relative z-10">
                {selectedStudent.name.charAt(0)}
              </div>
              
              <div className="space-y-2 relative z-10">
                <h2 className="text-4xl font-black text-text-primary tracking-tighter leading-tight">{selectedStudent.name}</h2>
                <p className="text-xs font-mono font-bold text-text-tertiary uppercase tracking-widest">{selectedStudent.usn}</p>
              </div>
              
              <div className="space-y-6 pt-6 border-t border-black/5 relative z-10">
                {[
                  { label: 'Unit / Branch', val: selectedStudent.branch_code },
                  { label: 'Cohort / Batch', val: selectedStudent.batch },
                  { label: 'Network State', val: selectedStudent.is_active ? 'Active Node' : 'Disconnected', status: true }
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em]">{item.label}</span>
                    {item.status ? (
                      <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${selectedStudent.is_active ? 'bg-success/10 text-success' : 'bg-black/5 text-text-tertiary'}`}>
                        {item.val}
                      </span>
                    ) : (
                      <span className="text-sm font-black text-text-primary tracking-tight">{item.val}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Stats & Calendar */}
            <div className="lg:col-span-8 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`p-8 rounded-[32px] border-2 flex flex-col justify-between h-48 transition-all hover:shadow-premium ${getPercentColor(stats.percent)}`}>
                  <span className="text-[10px] font-black uppercase tracking-[0.25em] opacity-60">Sync Frequency</span>
                  <span className="text-6xl font-black tracking-tighter">{stats.percent}%</span>
                </div>
                <div className="p-8 rounded-[32px] bg-white border-2 border-black/5 flex flex-col justify-between h-48 hover:shadow-premium transition-all group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.25em]">Live Streak</span>
                    <Flame size={20} className="text-accent group-hover:scale-125 transition-transform" />
                  </div>
                  <span className="text-6xl font-black text-text-primary tracking-tighter">{stats.currentStreak}</span>
                </div>
                <div className="p-8 rounded-[32px] bg-white border-2 border-black/5 flex flex-col justify-between h-48 hover:shadow-premium transition-all group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.25em]">Peak Velocity</span>
                    <Award size={20} className="text-primary-indigo group-hover:scale-125 transition-transform" />
                  </div>
                  <span className="text-6xl font-black text-text-primary tracking-tighter">{stats.maxStreak}</span>
                </div>
              </div>

              {/* Calendar Section Overhaul */}
              <div className="card-plate !p-10 space-y-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                  <div>
                    <h3 className="text-2xl font-black text-text-primary tracking-tighter">Engagement Matrix</h3>
                    <p className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em] mt-1">Temporal Participation Heatmap</p>
                  </div>
                  <div className="flex items-center gap-4 bg-black/5 p-2 rounded-2xl">
                    <button onClick={prevMonth} className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-xl text-text-tertiary hover:text-primary-indigo transition-all shadow-sm">
                      <ChevronLeft size={20} />
                    </button>
                    <span className="text-[11px] font-black text-text-primary uppercase tracking-widest min-w-[120px] text-center">
                      {monthYearString}
                    </span>
                    <button onClick={nextMonth} className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-xl text-text-tertiary hover:text-primary-indigo transition-all shadow-sm">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-4">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                    <div key={d} className="text-[10px] font-black text-text-tertiary text-center uppercase tracking-widest">{d}</div>
                  ))}
                  
                  {Array.from({ length: getFirstDayOfMonth(currentMonth.getFullYear(), currentMonth.getMonth()) }).map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square"></div>
                  ))}
                  
                  {Array.from({ length: getDaysInMonth(currentMonth.getFullYear(), currentMonth.getMonth()) }).map((_, i) => {
                    const day = i + 1;
                    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const sessionData = attendanceData.find(row => row.sessions?.date === dateStr);
                    const isPresent = sessionData?.present;
                    
                    return (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.01 }}
                        key={day}
                        title={sessionData ? `${sessionData.sessions.topic}` : 'No protocol instance'}
                        className={`
                          aspect-square rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-help relative group
                          ${sessionData ? 
                            (isPresent === true ? 'bg-success/5 border-success text-success shadow-lg shadow-success/10' : 
                             'bg-danger/5 border-danger text-danger shadow-lg shadow-danger/10') : 
                            'bg-black/[0.02] border-transparent text-text-tertiary opacity-30'}
                        `}
                      >
                        <span className="text-xs font-black">{day}</span>
                        {sessionData && (
                          <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${isPresent ? 'bg-success' : 'bg-danger'} animate-pulse`}></div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Details Table Overhaul */}
          <div className="card-plate !p-0 overflow-hidden shadow-premium">
            <div className="p-10 border-b border-black/5 bg-gradient-to-r from-white to-black/[0.01]">
              <h3 className="text-xs font-black text-text-tertiary uppercase tracking-[0.25em]">Session Log Pipeline</h3>
            </div>
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto custom-scrollbar">
              <table className="w-full text-left">
                <thead className="sticky top-0 z-10 bg-black text-[10px] text-white uppercase font-black tracking-[0.25em]">
                  <tr>
                    <th className="p-8 px-10">Timestamp</th>
                    <th className="p-8">Intelligence Node</th>
                    <th className="p-8">Interface</th>
                    <th className="p-8 px-10 text-right">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {attendanceData.map((row, i) => (
                    <tr key={i} className="hover:bg-black/[0.01] transition-all group">
                      <td className="p-8 px-10 text-sm font-mono font-bold text-text-tertiary uppercase tracking-widest">{new Date(row.sessions?.date).toLocaleDateString()}</td>
                      <td className="p-8 text-lg font-black text-text-primary tracking-tighter group-hover:text-primary-indigo transition-colors">{row.sessions?.topic}</td>
                      <td className="p-8 text-[11px] font-black text-text-tertiary uppercase tracking-widest opacity-60">{row.sessions?.session_type} Interface</td>
                      <td className="p-8 px-10 text-right">
                        {row.present 
                          ? <span className="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-success/10 text-success border border-success/20">Synchronized</span>
                          : <span className="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest bg-danger/10 text-danger border border-danger/20">Disconnected</span>
                        }
                      </td>
                    </tr>
                  ))}
                  {attendanceData.length === 0 && (
                    <tr>
                      <td colSpan="4" className="p-32 text-center text-text-tertiary font-black uppercase tracking-[0.2em] italic opacity-40">No telemetry records detected.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

    </div>
    </div>
  );
}
