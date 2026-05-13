import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../components/auth/AuthContext';
import { 
  CalendarDays, 
  TrendingUp, 
  Award, 
  Clock, 
  CheckCircle2, 
  XCircle,
  ChevronLeft,
  ChevronRight,
  Info,
  MoreHorizontal,
  Zap
} from 'lucide-react';
import welcomeIllustration from '../../assets/illustrations/welcome.png';

export default function MyAttendance() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    percentage: 0,
    attended: 0,
    total: 0,
    streak: 0,
    bestStreak: 0
  });
  const [sessions, setSessions] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [studentInfo, setStudentInfo] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (user) {
      if (user.student_id) {
        fetchAttendanceData();
      } else {
        setLoading(false);
      }
    }
  }, [user]);

  const fetchAttendanceData = async () => {
    setLoading(true);
    try {
      const { data: profile } = await supabase
        .from('students')
        .select('*')
        .eq('id', user.student_id)
        .single();
      setStudentInfo(profile);

      const { data: allSessions } = await supabase
        .from('sessions')
        .select('*')
        .order('date', { ascending: false });

      const { data: myAttendance } = await supabase
        .from('attendance')
        .select('*')
        .eq('student_id', user.student_id);

      const attendanceMap = {};
      myAttendance?.forEach(a => {
        attendanceMap[a.session_id] = a.present;
      });

      setSessions(allSessions || []);
      setAttendance(attendanceMap);

      const attendedCount = myAttendance?.filter(a => a.present).length || 0;
      const totalSessions = allSessions?.length || 0;
      const pct = totalSessions > 0 ? (attendedCount / totalSessions) * 100 : 0;

      let currentS = 0;
      for (const s of (allSessions || [])) {
        if (attendanceMap[s.id] === true) {
          currentS++;
        } else if (attendanceMap[s.id] === false || !attendanceMap[s.id]) {
          break;
        }
      }

      let maxStreak = 0;
      let tempStreak = 0;
      const sortedSessions = [...(allSessions || [])].reverse();
      sortedSessions.forEach(s => {
        if (attendanceMap[s.id] === true) {
          tempStreak++;
          maxStreak = Math.max(maxStreak, tempStreak);
        } else {
          tempStreak = 0;
        }
      });

      setStats({
        percentage: pct,
        attended: attendedCount,
        total: totalSessions,
        streak: currentS,
        bestStreak: maxStreak
      });

    } catch (err) {
      console.error("Error fetching student data:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse p-8">
        <div className="h-48 bg-white rounded-[32px] w-full shadow-sm"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-white rounded-2xl shadow-sm"></div>
          <div className="h-32 bg-white rounded-2xl shadow-sm"></div>
          <div className="h-32 bg-white rounded-2xl shadow-sm"></div>
        </div>
      </div>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const monthYearString = currentMonth.toLocaleString('default', { month: 'short', year: 'numeric' });

  return (
    <div className="max-w-[1600px] mx-auto space-y-12 pb-20 relative">
      {/* Dynamic Background */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary-indigo/10 rounded-full blur-[120px] -z-10 animate-pulse"></div>
      <div className="absolute top-1/2 -right-40 w-80 h-80 bg-accent/5 rounded-full blur-[100px] -z-10"></div>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-4">
        <div className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-primary-indigo/10 border border-primary-indigo/20 rounded-full text-[10px] font-black text-primary-indigo uppercase tracking-widest"
          >
            <TrendingUp size={12} fill="currentColor" />
            Performance Insight: Above Average
          </motion.div>
          <h1 className="super-title text-text-primary leading-[1.1]">
            My <span className="text-primary-indigo">Progress.</span>
          </h1>
          <p className="text-xl text-text-secondary max-w-xl font-medium leading-relaxed opacity-80">
            Track your synchronization with the Forge program and optimize your learning trajectory.
          </p>
        </div>
      </div>
      
      <motion.div 
        variants={item} 
        className="bg-gradient-to-br from-primary-indigo to-primary-dark rounded-[48px] p-10 md:p-16 text-white flex flex-col md:flex-row items-center justify-between relative overflow-hidden shadow-[0_40px_80px_-20px_rgba(99,102,241,0.4)] border border-white/10"
      >
        <div className="relative z-10 space-y-8 text-center md:text-left">
          <div className="space-y-2">
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter">Hello, {studentInfo?.name?.split(' ')[0] || 'Node'}!</h2>
            <p className="text-primary-soft/70 text-xl font-medium max-w-md leading-relaxed">
              System Uptime: <span className="text-white font-black">{Math.round(stats.percentage)}%</span> across {stats.total} scheduled operations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 justify-center md:justify-start">
            <button className="bg-white text-primary-indigo px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl active:scale-95">
              Launch Analytics
            </button>
            <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white/20 transition-all">
              Download Log
            </button>
          </div>
        </div>
        <div className="relative mt-12 md:mt-0">
          <div className="absolute inset-0 bg-white/20 rounded-full blur-[80px] -z-10 animate-pulse"></div>
          <motion.img 
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            src={welcomeIllustration} 
            alt="Welcome" 
            className="w-full max-w-[380px] drop-shadow-[0_32px_64px_rgba(0,0,0,0.5)]"
          />
        </div>
        
        {/* Abstract Background Decor */}
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
      </motion.div>

      {/* Modern Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Integrity', value: `${Math.round(stats.percentage)}%`, icon: TrendingUp, color: 'text-primary-indigo', bg: 'bg-primary-indigo/5' },
          { label: 'Longest Sync', value: `${stats.bestStreak} Cycles`, icon: Award, color: 'text-accent', bg: 'bg-accent/5' },
          { label: 'Active Streak', value: `${stats.streak} Cycles`, icon: Zap, color: 'text-success', bg: 'bg-success/5' }
        ].map((stat, i) => (
          <motion.div 
            key={i}
            variants={item} 
            className="card-plate flex items-center gap-6 group hover:scale-[1.02] transition-all"
          >
            <div className={`w-16 h-16 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform`}>
              <stat.icon size={32} />
            </div>
            <div>
              <p className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em] mb-1">{stat.label}</p>
              <p className="text-3xl font-black text-text-primary tracking-tight">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Calendar Card */}
        <motion.div variants={item} className="lg:col-span-4 h-fit">
          <div className="card-plate !p-8">
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-indigo/10 rounded-xl flex items-center justify-center text-primary-indigo">
                  <CalendarDays size={20} />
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
                const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const sessionForDay = sessions.find(s => s.date === dateStr);
                const isPresent = sessionForDay ? attendance[sessionForDay.id] : null;
                const isToday = new Date().toLocaleDateString('en-CA') === dateStr;
                
                return (
                  <div 
                    key={day}
                    className={`
                      aspect-square rounded-xl border-2 flex flex-col items-center justify-center transition-all cursor-help relative group overflow-hidden
                      ${sessionForDay ? 
                        (isPresent === true ? 'bg-success/5 border-success text-success shadow-[inset_0_0_12px_rgba(16,185,129,0.1)]' : 
                         isPresent === false ? 'bg-danger/5 border-danger text-danger shadow-[inset_0_0_12px_rgba(239,68,68,0.1)]' : 
                         'bg-white border-black/5 text-text-primary') : 
                        'bg-black/[0.02] border-transparent text-text-tertiary opacity-40'}
                      ${isToday ? 'ring-2 ring-primary-indigo ring-offset-2 scale-105 z-10' : ''}
                      hover:scale-110 hover:shadow-lg hover:z-20
                    `}
                  >
                    <span className={`text-[13px] ${sessionForDay ? 'font-black' : 'font-medium'}`}>{day}</span>
                    {isPresent === true && <div className="absolute bottom-1 w-1 h-1 bg-success rounded-full"></div>}
                    {isPresent === false && <div className="absolute bottom-1 w-1 h-1 bg-danger rounded-full"></div>}
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* List Card */}
        <motion.div variants={item} className="lg:col-span-8">
          <div className="card-plate !p-0 overflow-hidden group">
            <div className="p-8 border-b border-black/5 flex justify-between items-center bg-white/50 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent">
                  <Clock size={20} />
                </div>
                <h3 className="text-sm font-black text-text-tertiary uppercase tracking-widest">Recent Logs</h3>
              </div>
              <button className="w-10 h-10 bg-black/5 hover:bg-black/10 rounded-xl flex items-center justify-center text-text-tertiary transition-all"><MoreHorizontal size={20} /></button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-black/[0.02]">
                    <th className="px-8 py-5 text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em]">Operation Node</th>
                    <th className="px-8 py-5 text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em] text-center">Status</th>
                    <th className="px-8 py-5 text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em] text-right">Magnitude</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {sessions.slice(0, 10).map((s, i) => (
                    <tr key={s.id} className="hover:bg-primary-indigo/[0.02] transition-colors group/row">
                      <td className="px-8 py-6">
                        <div className="text-base font-black text-text-primary group-hover/row:text-primary-indigo transition-colors tracking-tight">{s.topic}</div>
                        <div className="text-[10px] text-text-tertiary font-black uppercase tracking-widest mt-1 opacity-60">
                          {new Date(s.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className={`
                          inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all
                          ${attendance[s.id] === true ? 'bg-success-bg text-success shadow-sm border border-success/10' : 
                            attendance[s.id] === false ? 'bg-danger-bg text-danger shadow-sm border border-danger/10' : 
                            'bg-black/5 text-text-tertiary'}
                        `}>
                          <div className={`w-1.5 h-1.5 rounded-full ${attendance[s.id] === true ? 'bg-success animate-pulse' : attendance[s.id] === false ? 'bg-danger' : 'bg-text-tertiary'}`}></div>
                          {attendance[s.id] === true ? 'Synchronized' : attendance[s.id] === false ? 'Disconnected' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <span className="text-sm font-black text-text-secondary">{s.duration_hours}H Load</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-6 bg-black/[0.01] border-t border-black/5 text-center">
              <button className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.3em] hover:text-primary-indigo transition-all">Load Archive Data</button>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}

