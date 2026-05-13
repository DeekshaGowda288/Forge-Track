import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Activity, UploadCloud, CheckSquare } from 'lucide-react';

export default function RecentActivityCard() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchActivity() {
      try {
        // Fetch recent attendance marks (grouped by session via distinct marked_at if possible, 
        // but Supabase JS doesn't support complex distinct easily, so we just order and dedup manually)
        const { data: attendanceData } = await supabase
          .from('attendance')
          .select('marked_at, marked_by, session_id, sessions(topic)')
          .order('marked_at', { ascending: false })
          .limit(20);

        // Fetch recent imports
        const { data: importData } = await supabase
          .from('import_log')
          .select('uploaded_at, uploaded_by, filename')
          .order('uploaded_at', { ascending: false })
          .limit(5);

        // Dedup attendance by session_id
        const uniqueSessions = new Set();
        const attendanceEvents = [];
        if (attendanceData) {
          for (const row of attendanceData) {
            if (!uniqueSessions.has(row.session_id) && row.marked_at) {
              uniqueSessions.add(row.session_id);
              attendanceEvents.push({
                type: 'attendance',
                timestamp: new Date(row.marked_at),
                description: `${row.marked_by} marked attendance for "${row.sessions?.topic}"`
              });
            }
          }
        }

        const importEvents = (importData || []).map(row => ({
          type: 'import',
          timestamp: new Date(row.uploaded_at),
          description: `${row.uploaded_by} imported CSV "${row.filename}"`
        }));

        // Combine, sort by time desc, take top 5
        const allEvents = [...attendanceEvents, ...importEvents]
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 5);

        setActivities(allEvents);
      } catch (err) {
        console.error("Error fetching recent activity:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchActivity();
  }, []);

  const formatRelativeTime = (date) => {
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const daysDifference = Math.round((date - new Date()) / (1000 * 60 * 60 * 24));
    
    if (daysDifference === 0) {
      const hoursDiff = Math.round((date - new Date()) / (1000 * 60 * 60));
      if (hoursDiff === 0) return 'Just now';
      return rtf.format(hoursDiff, 'hour');
    }
    return rtf.format(daysDifference, 'day');
  };

  if (loading) {
    return (
      <div className="card-plate h-full flex flex-col">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 bg-black/5 rounded-xl animate-pulse"></div>
          <div className="h-6 bg-black/5 rounded-lg w-32 animate-pulse"></div>
        </div>
        <div className="space-y-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="flex gap-3">
              <div className="w-8 h-8 bg-black/5 rounded-full animate-pulse shrink-0"></div>
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-black/5 rounded w-full animate-pulse"></div>
                <div className="h-3 bg-black/5 rounded w-1/3 animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card-plate h-full flex flex-col group">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-primary-indigo/10 rounded-xl flex items-center justify-center text-primary-indigo group-hover:rotate-[360deg] transition-all duration-700">
          <Activity size={20} />
        </div>
        <h2 className="text-sm font-black text-text-tertiary uppercase tracking-widest">
          Recent Activity
        </h2>
      </div>

      {activities.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-black/5 rounded-[24px] border border-dashed border-black/10">
          <p className="text-sm text-text-secondary font-bold">No system activity.</p>
        </div>
      ) : (
        <div className="flex-1 space-y-6 relative">
          {/* Vertical Line */}
          <div className="absolute left-5 top-2 bottom-2 w-0.5 bg-black/[0.03] z-0"></div>
          
          <ul className="space-y-8 relative z-10">
            {activities.map((activity, i) => (
              <motion.li 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                key={i} 
                className="flex items-start gap-4 group/item"
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm transition-all group-hover/item:scale-110 ${
                  activity.type === 'import' ? 'bg-accent/10 text-accent' : 'bg-primary-indigo/10 text-primary-indigo'
                }`}>
                  {activity.type === 'import' ? (
                    <UploadCloud size={18} />
                  ) : (
                    <CheckSquare size={18} />
                  )}
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <p className="text-sm font-bold text-text-primary leading-snug group-hover/item:text-primary-indigo transition-colors line-clamp-2">
                    {activity.description}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5 opacity-60">
                    <span className="text-[10px] font-black text-text-tertiary uppercase tracking-widest">
                      {formatRelativeTime(activity.timestamp)}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-text-tertiary"></span>
                    <span className="text-[10px] font-black text-text-tertiary uppercase tracking-widest capitalize">
                      {activity.type}
                    </span>
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>

          <button className="w-full py-4 mt-4 border-t border-black/5 text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em] hover:text-primary-indigo transition-all">
            View System Logs
          </button>
        </div>
      )}
    </div>
  );
}
