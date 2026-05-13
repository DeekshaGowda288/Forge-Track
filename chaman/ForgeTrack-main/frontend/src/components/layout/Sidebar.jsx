import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../auth/AuthContext';
import { 
  LayoutDashboard, 
  CheckSquare, 
  History, 
  BookOpen, 
  Upload, 
  UserCheck, 
  Calendar, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu
} from 'lucide-react';

export default function Sidebar({ isCollapsed, setIsCollapsed }) {
  const { role, user, signOut } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    await signOut();
  };

  const NavItem = ({ to, icon: Icon, label }) => {
    const isActive = location.pathname === to;
    
    return (
      <NavLink 
        to={to} 
        className={`relative flex items-center ${isCollapsed ? 'justify-center' : 'gap-4'} h-[60px] ${isCollapsed ? 'w-[60px] mx-auto rounded-2xl' : 'px-5 rounded-[20px]'} transition-all duration-300 group overflow-hidden`}
      >
        {isActive && (
          <motion.div 
            layoutId="sidebar-active"
            className="absolute inset-0 bg-white shadow-xl shadow-black/10"
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          />
        )}
        <div className={`relative z-10 flex items-center ${isCollapsed ? 'justify-center' : 'gap-4'} ${isActive ? 'text-primary-indigo' : 'text-white/60 group-hover:text-white group-hover:translate-x-1 transition-all duration-300'}`}>
          <div className={`shrink-0 ${isActive ? 'scale-110' : 'group-hover:scale-110'} transition-transform duration-300`}>
            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
          </div>
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="whitespace-nowrap font-bold tracking-tight text-[15px]"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </NavLink>
    );
  };

  return (
    <motion.aside 
      initial={false}
      animate={{ width: isCollapsed ? 100 : 300 }}
      transition={{ type: 'spring', stiffness: 250, damping: 30 }}
      className="hidden lg:flex flex-col bg-sidebar-bg h-[calc(100vh-48px)] sticky top-6 m-6 rounded-[40px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] overflow-hidden z-50 border border-white/5"
    >
      {/* Brand Header */}
      <div className={`p-8 flex items-center ${isCollapsed ? 'flex-col gap-8' : 'justify-between'}`}>
        <div className="flex items-center gap-4 overflow-hidden">
          <motion.div 
            whileHover={{ rotate: 15, scale: 1.1 }}
            className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-2xl shrink-0"
          >
            <span className="text-primary-indigo font-display font-black text-3xl">F</span>
          </motion.div>
          {!isCollapsed && (
            <motion.span 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-2xl font-display font-black text-white whitespace-nowrap tracking-tighter"
            >
              ForgeTrack
            </motion.span>
          )}
        </div>
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all text-white/50 hover:text-white ${isCollapsed ? 'mt-2' : ''}`}
        >
          <Menu size={22} />
        </button>
      </div>

      {/* User Profile Card */}
      <div className="px-6 mb-8">
        <motion.div 
          layout
          className={`bg-white/5 rounded-3xl p-5 border border-white/5 backdrop-blur-md flex items-center ${isCollapsed ? 'justify-center' : 'gap-4'}`}
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-indigo to-accent flex items-center justify-center font-black text-white text-xs shrink-0 shadow-lg">
            {user?.display_name?.charAt(0) || 'U'}
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <div className="text-sm font-black text-white truncate tracking-tight">
                {user?.display_name || 'User'}
              </div>
              <div className="text-[10px] text-white/40 mt-0.5 uppercase tracking-[0.15em] font-black">
                {role === 'mentor' ? 'Program Mentor' : 'AI-ML Student'}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Nav Section */}
      <div className="flex-1 px-5 space-y-8 overflow-y-auto overflow-x-hidden pb-8 no-scrollbar">
        {role === 'mentor' && (
          <div className="space-y-4">
            {!isCollapsed && <div className="text-[10px] font-black text-white/20 uppercase tracking-[3px] px-5 mb-4">Operations</div>}
            <NavItem to="/dashboard" icon={LayoutDashboard} label="Overview" />
            <NavItem to="/attendance" icon={CheckSquare} label="Mark Attendance" />
            <NavItem to="/history" icon={History} label="Student Records" />
            <NavItem to="/materials" icon={BookOpen} label="Learning Assets" />
            <NavItem to="/upload" icon={Upload} label="Data Sync" />
          </div>
        )}

        {role === 'student' && (
          <div className="space-y-4">
            {!isCollapsed && <div className="text-[10px] font-black text-white/20 uppercase tracking-[3px] px-5 mb-4">My Portal</div>}
            <NavItem to="/me/attendance" icon={UserCheck} label="Attendance" />
            <NavItem to="/me/upcoming" icon={Calendar} label="Upcoming" />
            <NavItem to="/me/materials" icon={BookOpen} label="Course Materials" />
          </div>
        )}
      </div>

      {/* Logout */}
      <div className="p-8 mt-auto border-t border-white/5 bg-black/10">
        <button 
          onClick={handleLogout}
          className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'gap-4'} h-[60px] rounded-2xl text-white/40 hover:text-white hover:bg-rose-500/10 transition-all font-black group ${isCollapsed ? 'rounded-2xl' : ''}`}
        >
          <LogOut size={22} className="group-hover:rotate-12 group-hover:text-rose-400 transition-all" />
          {!isCollapsed && <span className="text-sm tracking-tight">Sign Out</span>}
        </button>
      </div>
    </motion.aside>
  );
}


