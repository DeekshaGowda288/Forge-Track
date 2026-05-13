import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';

export default function TickerStrip() {
  const [stats, setStats] = useState({
    totalSessions: '-',
    overallAttendance: '-',
    activeStudents: '-',
    lastSessionDate: '-'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTickerStats() {
      try {
        // 1. Total sessions
        const { count: sessionCount } = await supabase
          .from('sessions')
          .select('*', { count: 'exact', head: true });

        // 2. Active students
        const { count: studentCount } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true);

        // 3. Last session date
        const { data: lastSession } = await supabase
          .from('sessions')
          .select('date')
          .order('date', { ascending: false })
          .limit(1)
          .maybeSingle();

        // 4. Overall Attendance %
        const { count: totalPresent } = await supabase
          .from('attendance')
          .select('*', { count: 'exact', head: true })
          .eq('present', true);
          
        const { count: totalAttendanceRows } = await supabase
          .from('attendance')
          .select('*', { count: 'exact', head: true });

        const attPercentage = totalAttendanceRows > 0 
          ? Math.round((totalPresent / totalAttendanceRows) * 100) + '%' 
          : '0%';

        setStats({
          totalSessions: sessionCount || 0,
          activeStudents: studentCount || 0,
          lastSessionDate: lastSession?.date ? new Date(lastSession.date).toLocaleDateString() : 'None',
          overallAttendance: attPercentage
        });
      } catch (err) {
        console.error("Ticker fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTickerStats();
  }, []);

    <div className="bg-white/40 backdrop-blur-xl border border-white rounded-[32px] p-8 shadow-premium flex flex-wrap items-center justify-between gap-10">
      <StatItem label="Program Velocity" value={stats.totalSessions} sub="Total Nodes" />
      <div className="hidden md:block w-px h-12 bg-black/5"></div>
      <StatItem label="Sync Integrity" value={stats.overallAttendance} sub="Global Mean" />
      <div className="hidden md:block w-px h-12 bg-black/5"></div>
      <StatItem label="Active Operators" value={stats.activeStudents} sub="Live Cohort" />
      <div className="hidden md:block w-px h-12 bg-black/5"></div>
      <StatItem label="Last Uplink" value={stats.lastSessionDate} sub="Interface Synced" />
    </div>
  );
}

const StatItem = ({ label, value, sub }) => (
  <div className="flex flex-col gap-1 min-w-[140px]">
    <span className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em]">{label}</span>
    <div className="flex items-baseline gap-2">
      <span className="text-3xl font-black text-text-primary tracking-tighter">
        {value}
      </span>
      <span className="text-[9px] font-black text-primary-indigo uppercase tracking-widest opacity-60">{sub}</span>
    </div>
  </div>
);
