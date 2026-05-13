import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { BarChart3 } from 'lucide-react';

export default function ProgramOverviewCard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOverview() {
      try {
        // 1. Total sessions
        const { count: totalSessions } = await supabase
          .from('sessions')
          .select('*', { count: 'exact', head: true });

        // 2. Total active students
        const { count: totalStudents } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true);

        // 3. Avg attendance %
        const { count: totalPresent } = await supabase
          .from('attendance')
          .select('*', { count: 'exact', head: true })
          .eq('present', true);
        const { count: totalAttendanceRows } = await supabase
          .from('attendance')
          .select('*', { count: 'exact', head: true });
          
        const avgAttendance = totalAttendanceRows > 0 
          ? Math.round((totalPresent / totalAttendanceRows) * 100) 
          : 0;

        // 4. Highest and lowest attendance students
        // Doing this client-side for simplicity since dataset is small (25 students * 15 sessions = 375 rows)
        const { data: attendanceData } = await supabase
          .from('attendance')
          .select('student_id, present, students(name)');

        if (attendanceData && attendanceData.length > 0) {
          const studentStats = {};
          attendanceData.forEach(row => {
            if (!studentStats[row.student_id]) {
              studentStats[row.student_id] = { name: row.students?.name, present: 0, total: 0 };
            }
            studentStats[row.student_id].total += 1;
            if (row.present) studentStats[row.student_id].present += 1;
          });

          const studentsArray = Object.values(studentStats).map(s => ({
            name: s.name,
            percentage: s.total > 0 ? (s.present / s.total) * 100 : 0
          }));

          studentsArray.sort((a, b) => b.percentage - a.percentage);
          
          const highest = studentsArray[0];
          const lowest = studentsArray[studentsArray.length - 1];

          setData({
            totalSessions: totalSessions || 0,
            avgAttendance,
            highest,
            lowest
          });
        } else {
          setData({ totalSessions: totalSessions || 0, avgAttendance: 0, highest: null, lowest: null });
        }

      } catch (err) {
        console.error("Error fetching program overview:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="card-plate h-full">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 bg-black/5 rounded-xl animate-pulse"></div>
          <div className="h-6 bg-black/5 rounded-lg w-32 animate-pulse"></div>
        </div>
        <div className="space-y-6">
          <div className="h-20 bg-black/5 rounded-2xl w-full animate-pulse"></div>
          <div className="h-12 bg-black/5 rounded-xl w-full animate-pulse"></div>
          <div className="h-12 bg-black/5 rounded-xl w-full animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-plate h-full flex flex-col group">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-primary-indigo/10 rounded-xl flex items-center justify-center text-primary-indigo group-hover:scale-110 transition-transform">
          <BarChart3 size={20} />
        </div>
        <h2 className="text-sm font-black text-text-tertiary uppercase tracking-widest">
          Program Pulse
        </h2>
      </div>

      {data && (
        <div className="flex-1 flex flex-col space-y-8">
          {/* Main Stat */}
          <div className="bg-gradient-to-br from-primary-indigo to-primary-dark rounded-[24px] p-6 text-white shadow-xl shadow-primary-indigo/20 relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70 mb-1">Mean Attendance</div>
              <div className="flex items-end gap-2">
                <span className="text-5xl font-black tracking-tighter">{data.avgAttendance}%</span>
                <span className="text-xs font-bold opacity-60 mb-2">Across {data.totalSessions} Nodes</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {data.highest && (
              <div className="space-y-3">
                <div className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em]">Top Synchronizer</div>
                <div className="flex items-center justify-between p-4 bg-black/5 rounded-2xl border border-transparent hover:border-black/5 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center text-success">
                      <BarChart3 size={14} />
                    </div>
                    <span className="text-sm font-bold text-text-primary truncate max-w-[140px]">{data.highest.name}</span>
                  </div>
                  <span className="px-3 py-1 bg-success-bg text-success text-[10px] font-black rounded-full uppercase tracking-widest">
                    {Math.round(data.highest.percentage)}% Stability
                  </span>
                </div>
              </div>
            )}
            
            {data.lowest && (
              <div className="space-y-3">
                <div className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em]">Maintenance Required</div>
                <div className="flex items-center justify-between p-4 bg-black/5 rounded-2xl border border-transparent hover:border-black/5 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-danger/10 flex items-center justify-center text-danger">
                      <BarChart3 size={14} />
                    </div>
                    <span className="text-sm font-bold text-text-primary truncate max-w-[140px]">{data.lowest.name}</span>
                  </div>
                  <span className="px-3 py-1 bg-danger-bg text-danger text-[10px] font-black rounded-full uppercase tracking-widest">
                    {Math.round(data.lowest.percentage)}% Latency
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
