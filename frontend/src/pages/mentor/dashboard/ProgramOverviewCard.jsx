import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { BarChart3, Activity, Users, Target } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProgramOverviewCard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOverview() {
      try {
        const { count: totalSessions } = await supabase.from('sessions').select('*', { count: 'exact', head: true });
        const { count: totalAttendanceRows } = await supabase.from('attendance').select('*', { count: 'exact', head: true });
        
        let overviewData = null;
        if (totalSessions > 0 || totalAttendanceRows > 0) {
           // We have real data
           const { count: totalPresent } = await supabase.from('attendance').select('*', { count: 'exact', head: true }).eq('present', true);
           const avgAttendance = totalAttendanceRows > 0 ? Math.round((totalPresent / totalAttendanceRows) * 100) : 0;
           
           const { data: attendanceData } = await supabase.from('attendance').select('student_id, present, students(name)');
           let highest = null, lowest = null;
           if (attendanceData && attendanceData.length > 0) {
             const studentStats = {};
             attendanceData.forEach(row => {
               if (!studentStats[row.student_id]) studentStats[row.student_id] = { name: row.students?.name || 'Unknown', present: 0, total: 0 };
               studentStats[row.student_id].total += 1;
               if (row.present) studentStats[row.student_id].present += 1;
             });
             const studentsArray = Object.values(studentStats).map(s => ({ name: s.name, percentage: s.total > 0 ? (s.present / s.total) * 100 : 0 }));
             studentsArray.sort((a, b) => b.percentage - a.percentage);
             highest = studentsArray[0];
             lowest = studentsArray[studentsArray.length - 1];
           }
           overviewData = { avgAttendance, highest, lowest };
        } else {
           overviewData = { avgAttendance: 0, highest: null, lowest: null };
        }
        setData(overviewData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchOverview();
  }, []);

  if (loading) return <div className="card-plate h-full animate-pulse"><div className="h-4 bg-white/5 rounded w-1/2"></div></div>;

  return (
    <div className="card-plate h-full flex flex-col justify-between group">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-xl font-bold text-text-primary flex items-center gap-3">
          <div className="p-2 bg-primary-indigo/20 text-primary-indigo rounded-xl">
            <Activity size={20} />
          </div>
          Program Health
        </h2>
        <span className="px-3 py-1 bg-white/5 text-[10px] text-text-tertiary uppercase tracking-widest font-black rounded-full border border-border-default shadow-inner">Live Data</span>
      </div>

      {data && (
        <div className="flex gap-6 items-end">
          {/* Main Stat */}
          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-widest font-black text-text-tertiary mb-2">Cohort Attendance</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-text-secondary">
                {data.avgAttendance}%
              </h3>
              <span className="text-success font-bold text-sm tracking-tight">+2.4%</span>
            </div>
            
            {/* Visual Bar */}
            <div className="mt-6 h-2 w-full bg-white/5 rounded-full overflow-hidden shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${data.avgAttendance}%` }}
                className="h-full bg-gradient-to-r from-primary-hover to-primary-indigo rounded-full shadow-[0_0_10px_rgba(99,102,241,0.8)]"
              />
            </div>
          </div>

          {/* Sub Stats */}
          <div className="flex-1 space-y-4">
            {data.highest && (
               <div className="p-4 rounded-2xl bg-white/[0.02] border border-border-subtle shadow-inner">
                 <div className="flex items-center gap-3 mb-1">
                   <Target size={14} className="text-success" />
                   <p className="text-[10px] uppercase tracking-widest font-black text-text-tertiary">Top Performer</p>
                 </div>
                 <div className="flex justify-between items-center">
                   <span className="text-sm font-bold text-text-primary truncate">{data.highest.name}</span>
                   <span className="text-success font-bold text-sm">{Math.round(data.highest.percentage)}%</span>
                 </div>
               </div>
            )}
            {data.lowest && (
               <div className="p-4 rounded-2xl bg-white/[0.02] border border-border-subtle shadow-inner">
                 <div className="flex items-center gap-3 mb-1">
                   <Target size={14} className="text-danger" />
                   <p className="text-[10px] uppercase tracking-widest font-black text-text-tertiary">Needs Attention</p>
                 </div>
                 <div className="flex justify-between items-center">
                   <span className="text-sm font-bold text-text-primary truncate">{data.lowest.name}</span>
                   <span className="text-danger font-bold text-sm">{Math.round(data.lowest.percentage)}%</span>
                 </div>
               </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
