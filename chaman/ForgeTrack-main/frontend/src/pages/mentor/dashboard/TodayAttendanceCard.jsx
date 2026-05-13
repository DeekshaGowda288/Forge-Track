import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import { UserCheck } from 'lucide-react';

export default function TodayAttendanceCard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchTodayAttendance() {
      const today = new Date().toLocaleDateString('en-CA');
      
      try {
        // First get today's session
        const { data: session } = await supabase
          .from('sessions')
          .select('id')
          .eq('date', today)
          .maybeSingle();

        if (!session) {
          setLoading(false);
          return;
        }

        // Then get attendance for this session, joining student names
        const { data: attendance } = await supabase
          .from('attendance')
          .select(`
            present,
            students ( name )
          `)
          .eq('session_id', session.id);

        if (!attendance || attendance.length === 0) {
          setData({ marked: false });
        } else {
          const presentCount = attendance.filter(a => a.present).length;
          const totalCount = attendance.length;
          const absentees = attendance
            .filter(a => !a.present)
            .map(a => a.students?.name)
            .filter(Boolean);

          setData({
            marked: true,
            presentCount,
            totalCount,
            absentees
          });
        }
      } catch (err) {
        console.error("Error fetching today's attendance:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTodayAttendance();
  }, []);

  if (loading) {
    return (
      <div className="card-plate h-full flex flex-col">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 bg-black/5 rounded-xl animate-pulse"></div>
          <div className="h-6 bg-black/5 rounded-lg w-32 animate-pulse"></div>
        </div>
        <div className="space-y-4">
          <div className="h-4 bg-black/5 rounded-lg w-full animate-pulse"></div>
          <div className="h-12 bg-black/5 rounded-xl w-full animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="card-plate h-full flex flex-col group overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl -z-10 group-hover:bg-accent/10 transition-all duration-700"></div>
      
      <div className="flex items-center gap-4 mb-10">
        <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent shadow-inner group-hover:rotate-12 group-hover:scale-110 transition-all duration-500">
          <UserCheck size={24} />
        </div>
        <div>
          <h2 className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.25em]">
            Sync Verification
          </h2>
          <p className="text-sm font-black text-text-primary tracking-tight">Real-time Presence</p>
        </div>
      </div>

      {!data ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-10 bg-black/[0.02] rounded-[40px] border-2 border-dashed border-black/5">
          <p className="text-lg font-black text-text-primary tracking-tight opacity-40">No Uplink Established</p>
          <p className="text-[10px] text-text-tertiary font-black uppercase tracking-widest mt-2">Waiting for session initialization</p>
        </div>
      ) : !data.marked ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-10 bg-black/[0.02] rounded-[40px] border-2 border-dashed border-black/5">
          <div className="space-y-2 mb-10">
            <p className="text-lg font-black text-text-primary tracking-tight">Sync Pending</p>
            <p className="text-[10px] text-text-tertiary font-black uppercase tracking-widest opacity-60">Manual override required</p>
          </div>
          <button 
            onClick={() => navigate('/attendance')}
            className="w-full h-16 bg-white text-text-primary border-2 border-black/5 rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-xl active:scale-95"
          >
            Start Verification
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <div className="flex justify-between items-end mb-6">
            <div className="flex items-baseline gap-2">
              <span className="text-6xl font-black text-text-primary tracking-tighter leading-none">
                {data.presentCount}
              </span>
              <span className="text-xl font-black text-text-tertiary opacity-40">
                / {data.totalCount}
              </span>
            </div>
            <div className="text-[10px] font-black text-success uppercase tracking-widest bg-success/10 border border-success/20 px-4 py-2 rounded-xl shadow-sm">
              {Math.round((data.presentCount / Math.max(1, data.totalCount)) * 100)}% Synchronized
            </div>
          </div>
          
          {/* Premium Progress Bar */}
          <div className="w-full h-4 bg-black/5 rounded-full overflow-hidden mb-10 p-1 shadow-inner">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(data.presentCount / Math.max(1, data.totalCount)) * 100}%` }}
              transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-gradient-to-r from-primary-indigo to-accent rounded-full shadow-[0_0_20px_rgba(99,102,241,0.4)] relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
            </motion.div>
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-5">
              <div className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.2em]">Offline Nodes</div>
              <div className="text-[10px] font-black text-danger uppercase tracking-widest">{data.absentees.length} Disconnected</div>
            </div>
            
            {data.absentees.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-10 bg-success/5 rounded-[32px] border-2 border-success/10"
              >
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-success shadow-lg mb-4">
                  <UserCheck size={24} />
                </div>
                <p className="text-sm font-black text-text-primary tracking-tight">Full Integrity Achieved</p>
                <p className="text-[10px] text-success font-black uppercase tracking-widest mt-1">100% Connectivity</p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {data.absentees.slice(0, 4).map((name, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex items-center justify-between p-4 bg-white border border-black/5 rounded-2xl transition-all hover:shadow-lg hover:scale-[1.02] cursor-default"
                  >
                    <span className="text-xs font-black text-text-primary tracking-tight">{name}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse"></div>
                      <span className="text-[9px] font-black text-danger uppercase tracking-widest opacity-60">Critical</span>
                    </div>
                  </motion.div>
                ))}
                {data.absentees.length > 4 && (
                  <button 
                    onClick={() => navigate('/attendance')}
                    className="w-full py-4 text-[10px] font-black text-text-tertiary uppercase tracking-[0.25em] hover:text-primary-indigo hover:bg-primary-indigo/5 rounded-2xl transition-all mt-2"
                  >
                    + {data.absentees.length - 4} Additional Exceptions
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
