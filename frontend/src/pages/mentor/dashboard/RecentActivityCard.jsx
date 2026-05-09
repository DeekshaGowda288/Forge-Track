import React, { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Clock, CheckCircle2, XCircle, MoreHorizontal } from 'lucide-react';

export default function RecentActivityCard() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchActivity() {
      try {
        const { data, error } = await supabase
          .from('attendance')
          .select('id, present, marked_at, students(name, usn), sessions(date, topic)')
          .order('marked_at', { ascending: false })
          .limit(5);

        if (error) throw error;
        
        if (data && data.length > 0) {
          setActivities(data);
        } else {
          setActivities([]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchActivity();
  }, []);

  if (loading) return <div className="card-plate h-full animate-pulse"><div className="h-4 bg-white/5 rounded w-1/2"></div></div>;

  return (
    <div className="card-plate h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-text-primary flex items-center gap-3">
          <div className="p-2 bg-text-secondary/10 text-text-secondary rounded-xl">
            <Clock size={20} />
          </div>
          Action Stream
        </h2>
        <button className="p-2 hover:bg-white/5 rounded-full transition-colors text-text-tertiary">
          <MoreHorizontal size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {activities.length > 0 ? (
          <div className="space-y-4">
            {activities.map((act) => (
              <div key={act.id} className="flex gap-4 p-3 rounded-2xl hover:bg-white/[0.02] transition-colors border border-transparent hover:border-border-subtle group">
                <div className="shrink-0 mt-1">
                  {act.present ? (
                    <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
                      <CheckCircle2 size={16} className="text-success" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-danger/10 flex items-center justify-center">
                      <XCircle size={16} className="text-danger" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-text-primary truncate">
                    {act.students?.name}
                  </p>
                  <p className="text-[11px] text-text-tertiary font-medium mt-0.5 truncate gap-2 flex items-center">
                    <span>{act.students?.usn}</span>
                    <span className="w-1 h-1 rounded-full bg-text-tertiary/30"></span>
                    <span>{act.sessions?.topic}</span>
                  </p>
                </div>
                <div className="shrink-0 text-right">
                   <p className="text-[10px] text-text-tertiary font-black uppercase tracking-widest">
                     {new Date(act.marked_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm font-medium text-text-tertiary">No recent activity found.</p>
        )}
      </div>
    </div>
  );
}
