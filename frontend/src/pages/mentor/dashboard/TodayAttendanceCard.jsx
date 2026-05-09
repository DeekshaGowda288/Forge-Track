import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Calendar, User, UserCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TodayAttendanceCard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTodaysAttendance() {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        const { data: sessionData } = await supabase.from('sessions').select('*').eq('date', todayStr).single();

        if (sessionData) {
          const { count: presentCount } = await supabase.from('attendance').select('*', { count: 'exact', head: true }).eq('session_id', sessionData.id).eq('present', true);
          const { count: absentCount } = await supabase.from('attendance').select('*', { count: 'exact', head: true }).eq('session_id', sessionData.id).eq('present', false);
          setData({ present: presentCount || 0, absent: absentCount || 0, total: (presentCount || 0) + (absentCount || 0), hasSession: true });
        } else {
          setData({ hasSession: false });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchTodaysAttendance();
  }, []);

  if (loading) return <div className="card-plate h-full animate-pulse"><div className="h-4 bg-white/5 rounded w-1/2"></div></div>;

  if (!data?.hasSession) {
    return (
      <div className="card-plate h-full flex flex-col items-center justify-center text-center p-8 border-dashed border-2 border-border-default bg-transparent shadow-none">
        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4"><Calendar size={24} className="text-text-tertiary" /></div>
        <h3 className="text-lg font-bold text-text-primary mb-2">No Active Session</h3>
        <p className="text-sm text-text-tertiary">Create a session today to start tracking attendance.</p>
      </div>
    );
  }

  const attendancePercentage = data.total > 0 ? Math.round((data.present / data.total) * 100) : 0;

  return (
    <div className="card-plate h-full flex flex-col justify-between overflow-hidden relative group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary-indigo/5 rounded-full blur-[40px] -z-10 group-hover:bg-primary-indigo/10 transition-colors"></div>
      
      <div className="flex justify-between items-center mb-6 z-10">
        <h2 className="text-xl font-bold text-text-primary flex items-center gap-3">
          <div className="p-2 bg-success/10 text-success rounded-xl">
            <UserCheck size={20} />
          </div>
          Active Cadence
        </h2>
      </div>

      <div className="flex items-center gap-8 z-10">
        {/* Radial Progress Minimalist */}
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
            <path className="text-white/5" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <motion.path 
              initial={{ strokeDasharray: "0, 100" }}
              animate={{ strokeDasharray: `${attendancePercentage}, 100` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="text-primary-indigo" 
              strokeWidth="3" 
              strokeDasharray={`${attendancePercentage}, 100`} 
              strokeLinecap="round" 
              stroke="currentColor" 
              fill="none" 
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="text-2xl font-black text-text-primary leading-none">{attendancePercentage}%</span>
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-border-subtle shadow-inner">
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-success"></div>
               <span className="text-sm font-bold text-text-secondary">Present</span>
             </div>
             <span className="text-lg font-black text-text-primary">{data.present}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-border-subtle shadow-inner">
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-danger"></div>
               <span className="text-sm font-bold text-text-secondary">Absent</span>
             </div>
             <span className="text-lg font-black text-text-primary">{data.absent}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
