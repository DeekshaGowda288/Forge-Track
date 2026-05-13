import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../components/auth/AuthContext';
import TickerStrip from './dashboard/TickerStrip';
import TodaySessionCard from './dashboard/TodaySessionCard';
import TodayAttendanceCard from './dashboard/TodayAttendanceCard';
import ProgramOverviewCard from './dashboard/ProgramOverviewCard';
import RecentActivityCard from './dashboard/RecentActivityCard';
import { LayoutDashboard, Zap } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000 relative">
      {/* Decorative Elements */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary-indigo/10 rounded-full blur-[100px] -z-10 animate-pulse"></div>
      <div className="absolute top-1/2 -left-24 w-72 h-72 bg-accent/5 rounded-full blur-[80px] -z-10"></div>

      {/* Hero Section */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-4">
        <div className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-primary-indigo/10 border border-primary-indigo/20 rounded-full text-[10px] font-black text-primary-indigo uppercase tracking-widest"
          >
            <Zap size={12} fill="currentColor" />
            Live System Status: Optimal
          </motion.div>
          <h1 className="super-title text-text-primary leading-[1.1]">
            Welcome Back, <br />
            <span className="text-primary-indigo">{user?.display_name?.split(' ')[0] || 'Mentor'}</span>
          </h1>
          <p className="text-xl text-text-secondary max-w-xl font-medium leading-relaxed opacity-80">
            Monitor the pulse of the Forge AI-ML Bootcamp and manage your cohorts with precision.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button className="btn-primary flex items-center gap-3">
            <LayoutDashboard size={20} />
            Generate Report
          </button>
        </div>
      </div>

      <TickerStrip />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column - Today's Status */}
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <TodaySessionCard />
            <TodayAttendanceCard />
          </div>
          
          <ProgramOverviewCard />
        </div>

        {/* Right Column - Activity & Feed */}
        <div className="lg:col-span-4">
          <RecentActivityCard />
        </div>
      </div>
    </div>
  );
}
