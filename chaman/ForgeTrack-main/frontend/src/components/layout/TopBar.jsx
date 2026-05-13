import React from 'react';
import { useAuth } from '../auth/AuthContext';
import { Search, Bell, Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export default function TopBar() {
  const { user } = useAuth();
  const location = useLocation();

  const getBreadcrumb = () => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'Overview / Dashboard';
    if (path.includes('attendance') && !path.includes('me')) return 'Activity / Mark Attendance';
    if (path.includes('history')) return 'Activity / Student History';
    if (path.includes('materials') && !path.includes('me')) return 'Activity / Materials';
    if (path.includes('upload')) return 'Data / Upload CSV';
    if (path.includes('me/attendance')) return 'Overview / My Attendance';
    if (path.includes('me/upcoming')) return 'Overview / Upcoming';
    if (path.includes('me/materials')) return 'Resources / Materials';
    return 'Overview';
  };

  return (
    <header className="h-[100px] px-8 lg:px-12 flex items-center justify-between bg-transparent z-10 sticky top-0">
      <div className="flex items-center gap-6">
        <button className="lg:hidden p-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-white/20">
          <Menu size={20} className="text-text-primary" />
        </button>
        <div className="animate-in slide-in-from-left duration-700">
          <div className="text-[10px] text-text-tertiary font-black uppercase tracking-[0.2em] mb-1 opacity-60">
            {getBreadcrumb()}
          </div>
          <h2 className="text-2xl font-display font-black text-text-primary tracking-tight">
            {getBreadcrumb().split(' / ').pop()}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative hidden md:block group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-tertiary group-focus-within:text-primary-indigo transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search everything..." 
            className="w-[320px] bg-white/50 backdrop-blur-md border border-white/40 rounded-[20px] pl-14 pr-6 h-[54px] text-sm text-text-primary placeholder:text-text-tertiary/60 focus:bg-white focus:border-primary-indigo focus:ring-4 focus:ring-primary-indigo/5 outline-none transition-all shadow-premium"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-1 bg-text-tertiary/10 rounded-lg text-[10px] font-black text-text-tertiary uppercase tracking-tighter hidden group-focus-within:block">
            ⌘ K
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="p-3.5 bg-white/80 backdrop-blur-md rounded-[18px] border border-white/40 text-text-secondary hover:text-primary-indigo hover:scale-105 transition-all shadow-sm relative group">
            <Bell size={20} />
            <span className="absolute top-3.5 right-3.5 w-2.5 h-2.5 bg-danger rounded-full border-2 border-white group-hover:animate-ping"></span>
          </button>

          <div className="flex items-center gap-4 pl-6 border-l border-black/5 ml-2">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-black text-text-primary tracking-tight">{user?.display_name || 'User'}</div>
              <div className="flex items-center justify-end gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse"></span>
                <div className="text-[10px] text-text-tertiary font-black uppercase tracking-widest opacity-60">Status: Active</div>
              </div>
            </div>
            <div className="w-13 h-13 rounded-2xl bg-white border border-white/60 p-1 shadow-premium group cursor-pointer overflow-hidden">
              <div className="w-full h-full rounded-xl bg-gradient-to-br from-primary-indigo to-primary-dark flex items-center justify-center text-white font-black text-xl group-hover:scale-110 transition-transform duration-300 shadow-inner">
                {user?.display_name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

