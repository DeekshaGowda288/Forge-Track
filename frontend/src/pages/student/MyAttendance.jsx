import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../components/auth/AuthContext';
import { CalendarDays, TrendingUp, Award, Clock, CheckCircle2, XCircle, ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import welcomeIllustration from '../../assets/illustrations/welcome.png';

export default function MyAttendance() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ percentage: 0, attended: 0, total: 0, streak: 0, bestStreak: 0 });
  const [sessions, setSessions] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [studentInfo, setStudentInfo] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (user?.student_id) {
      fetchAttendanceData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchAttendanceData = async () => {
    setLoading(true);
    try {
      const { data: profile } = await supabase.from('students').select('*').eq('id', user.student_id).single();
      setStudentInfo(profile);

      const { data: allSessions } = await supabase.from('sessions').select('*').order('date', { ascending: false });
      const { data: myAttendance } = await supabase.from('attendance').select('*').eq('student_id', user.student_id);

      processAttendance(allSessions || [], myAttendance || []);
    } catch (err) {
      console.error("Error fetching student data:", err);
    } finally {
      setLoading(false);
    }
  };

  const processAttendance = (allSessions, myAttendance) => {
    const attendanceMap = {};
    myAttendance.forEach(a => { attendanceMap[a.session_id] = a.present !== undefined ? a.present : a.status === 'present'; });
    setSessions(allSessions || []);
    setAttendance(attendanceMap);

    const attendedCount = myAttendance.filter(a => a.present === true || a.status === 'present').length || 0;
    const totalSessions = allSessions?.length || 0;
    const pct = totalSessions > 0 ? (attendedCount / totalSessions) * 100 : 0;

    let currentS = 0;
    for (const s of (allSessions || [])) {
      if (attendanceMap[s.id]) currentS++;
      else if (attendanceMap[s.id] === false || !attendanceMap[s.id]) break;
    }

    let maxStreak = 0, tempStreak = 0;
    const sortedSessions = [...(allSessions || [])].reverse();
    sortedSessions.forEach(s => {
      if (attendanceMap[s.id]) { tempStreak++; maxStreak = Math.max(maxStreak, tempStreak); } 
      else tempStreak = 0;
    });

    setStats({ percentage: pct, attended: attendedCount, total: totalSessions, streak: currentS, bestStreak: maxStreak });
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse p-8">
        <div className="h-48 card-plate w-full"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 card-plate"></div>
          <div className="h-32 card-plate"></div>
          <div className="h-32 card-plate"></div>
        </div>
      </div>
    );
  }

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const monthYearString = currentMonth.toLocaleString('default', { month: 'short', year: 'numeric' });

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 relative overflow-hidden">
      <motion.div animate={{ y: [0, 50, 0], x: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} className="absolute top-10 left-1/2 w-48 h-48 bg-primary-indigo/10 rounded-full blur-3xl -z-10" />
      <motion.div animate={{ y: [0, -40, 0], scale: [1, 1.1, 1] }} transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-10 right-20 w-64 h-64 bg-accent/10 rounded-full blur-[120px] -z-10" />

      <div className="mb-12">
        <div className="space-y-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-primary-indigo/20 text-primary-indigo border border-primary-indigo/30 text-[11px] font-black uppercase tracking-[0.2em] shadow-lg shadow-primary-indigo/10">
            <CalendarDays size={14} className="animate-pulse" />
            Performance Tracking
          </motion.div>
          <h1 className="super-title text-text-primary flex items-center gap-4">My Attendance</h1>
        </div>
      </div>
      
      <motion.div variants={item} className="bg-gradient-to-r from-primary-indigo to-primary-hover rounded-[40px] p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between relative overflow-hidden shadow-2xl border border-white/10">
        <div className="relative z-10 space-y-6 text-center md:text-left">
          <h1 className="text-4xl text-white font-black tracking-tight">Hello, {studentInfo?.name?.split(' ')[0] || 'Cadet'}! 👋</h1>
          <p className="text-white/80 text-xl font-medium max-w-md leading-relaxed">
            You've attended <span className="text-white font-black underline decoration-white/30 underline-offset-8">{stats.attended}</span> out of <span className="text-white font-black">{stats.total}</span> sessions this block.
          </p>
          <button className="bg-white text-primary-indigo px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-2xl shadow-black/40 active:scale-95">
            View Analytics
          </button>
        </div>
        <div className="w-full max-w-[280px] md:max-w-[400px] mt-8 md:mt-0 relative z-10">
           {welcomeIllustration && <motion.img animate={{ y: [0, -20, 0], rotate: [0, 2, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} src={welcomeIllustration} alt="Welcome" className="w-full drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)]" />}
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none"></div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={item} className="card-plate flex items-center gap-6">
          <div className="w-14 h-14 bg-primary-indigo/20 rounded-2xl flex items-center justify-center text-primary-indigo"><TrendingUp size={28} /></div>
          <div>
            <p className="text-text-tertiary text-[10px] font-black uppercase tracking-widest">Attendance</p>
            <p className="text-3xl font-display font-black text-text-primary">{Math.round(stats.percentage)}%</p>
          </div>
        </motion.div>
        <motion.div variants={item} className="card-plate flex items-center gap-6">
          <div className="w-14 h-14 bg-warning/20 rounded-2xl flex items-center justify-center text-warning"><Award size={28} /></div>
          <div>
            <p className="text-text-tertiary text-[10px] font-black uppercase tracking-widest">Best Streak</p>
            <p className="text-3xl font-display font-black text-text-primary">{stats.bestStreak} Days</p>
          </div>
        </motion.div>
        <motion.div variants={item} className="card-plate flex items-center gap-6">
          <div className="w-14 h-14 bg-success/20 rounded-2xl flex items-center justify-center text-success"><CheckCircle2 size={28} /></div>
          <div>
            <p className="text-text-tertiary text-[10px] font-black uppercase tracking-widest">Current Streak</p>
            <p className="text-3xl font-display font-black text-text-primary">{stats.streak} Days</p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div variants={item} className="lg:col-span-1 space-y-6">
          <div className="card-plate">
            <div className="flex flex-wrap items-center justify-between mb-8 gap-2">
              <h3 className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em] flex items-center gap-2 shrink-0">Schedule</h3>
              <div className="flex items-center gap-0.5 bg-bg-main p-0.5 rounded-lg border border-border-default overflow-hidden">
                <button onClick={prevMonth} className="p-1 hover:bg-white/5 rounded-md transition-all text-text-secondary"><ChevronLeft size={12} /></button>
                <span className="text-[9px] font-black px-1.5 text-text-primary min-w-[60px] text-center uppercase tracking-tighter">{monthYearString}</span>
                <button onClick={nextMonth} className="p-1 hover:bg-white/5 rounded-md transition-all text-text-secondary"><ChevronRight size={12} /></button>
              </div>
            </div>
            
            <div className="grid grid-cols-7 gap-1">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
                <div key={idx} className="text-[10px] font-black text-text-tertiary text-center mb-1 uppercase opacity-40">{d}</div>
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
                  <div key={day} className={`aspect-square min-h-[38px] rounded-lg border flex flex-col items-center justify-center transition-all cursor-help relative group
                      ${sessionForDay ? (isPresent === true ? 'bg-success/20 border-success/30 text-success shadow-inner' : isPresent === false ? 'bg-danger/20 border-danger/30 text-danger shadow-inner' : 'bg-white/5 border-border-default text-text-primary') : 'bg-transparent border-transparent text-text-tertiary opacity-40'}
                      ${isToday ? 'ring-2 ring-primary-indigo ring-offset-2 ring-offset-bg-main' : ''}
                      hover:scale-105 hover:bg-white/10 hover:z-10`}
                  >
                    <span className={`text-[11px] ${sessionForDay ? 'font-black' : 'font-medium'}`}>{day}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        <motion.div variants={item} className="lg:col-span-2">
          <div className="card-plate !p-0 overflow-hidden">
            <div className="p-6 border-b border-border-subtle flex justify-between items-center bg-white/[0.02]">
              <h3 className="text-[14px] font-black text-text-primary uppercase tracking-[0.2em]">Recent Sessions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-bg-main/50">
                    <th className="p-4 text-[9px] font-black text-text-tertiary uppercase tracking-[0.2em]">Topic</th>
                    <th className="p-4 text-[9px] font-black text-text-tertiary uppercase tracking-[0.2em] text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {sessions.slice(0, 8).map((s, idx) => (
                    <tr key={s.id || idx} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="p-4">
                        <div className="text-sm font-bold text-text-primary group-hover:text-primary-indigo transition-colors">{s.topic}</div>
                        <div className="text-[10px] text-text-tertiary font-bold tracking-widest uppercase">{new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-3 py-1 rounded-[8px] text-[9px] font-black uppercase tracking-[0.2em]
                          ${attendance[s.id] === true ? 'bg-success/10 text-success border border-success/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 
                            attendance[s.id] === false ? 'bg-danger/10 text-danger border border-danger/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 
                            'bg-white/5 text-text-tertiary border border-border-default'}
                        `}>
                          {attendance[s.id] === true ? 'Present' : attendance[s.id] === false ? 'Absent' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
