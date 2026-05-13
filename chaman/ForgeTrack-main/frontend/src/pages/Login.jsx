import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useSpring, useMotionValue, useTransform } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../components/auth/AuthContext';
import { Lock, Mail, User, ArrowRight, ShieldCheck, GraduationCap } from 'lucide-react';

export default function Login() {
  const [activeTab, setActiveTab] = useState('mentor');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [needsPasswordChange, setNeedsPasswordChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  const navigate = useNavigate();
  
  // Antigravity Cursor Physics
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 40, stiffness: 300 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    let email = identifier;
    if (activeTab === 'student') {
      email = `${identifier}@forge.local`;
    }

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;

      if (activeTab === 'student' && password === identifier) {
        setNeedsPasswordChange(true);
        setLoading(false);
        return;
      }

      const { data: userProfile } = await supabase
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .single();

      if (userProfile?.role === 'mentor') {
        navigate('/dashboard');
      } else {
        navigate('/me/attendance');
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) throw updateError;
      navigate('/me/attendance');
    } catch (err) {
      setError(err.message || 'Failed to update password');
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col md:flex-row relative overflow-hidden bg-bg-main font-body select-none">
      
      {/* Background Liquid Layer */}
      <div className="absolute inset-0 -z-30 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[1200px] h-[1200px] bg-primary-indigo/5 rounded-full blur-[200px] animate-pulse"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[1200px] h-[1200px] bg-accent/5 rounded-full blur-[200px]"></div>
      </div>

      {/* Cursor Glow */}
      <motion.div 
        style={{ x: cursorX, y: cursorY }}
        className="fixed pointer-events-none w-[800px] h-[800px] bg-primary-indigo/[0.03] rounded-full blur-[150px] -z-10 -translate-x-1/2 -translate-y-1/2"
      />

      {/* LEFT SECTION: Branding & Visuals (60%) */}
      <div className="hidden md:flex flex-[1.5] flex-col p-24 justify-between relative overflow-hidden border-r border-black/5">
        <div className="z-10">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-5 mb-24"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-primary-indigo to-primary-dark rounded-[24px] flex items-center justify-center shadow-2xl shadow-primary-indigo/40 ring-4 ring-white">
              <ShieldCheck className="text-white" size={36} />
            </div>
            <div>
              <h2 className="text-3xl font-black text-text-primary tracking-tighter leading-none">ForgeTrack</h2>
              <p className="text-[10px] font-black text-primary-indigo uppercase tracking-[0.3em] mt-1">Intelligence Protocol</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-3xl"
          >
            <h1 className="text-[160px] font-black text-text-primary leading-[0.8] tracking-tighter mb-12">
              MASTER <br /> <span className="text-primary-indigo">PROGRESS.</span>
            </h1>
            <div className="flex items-center gap-6">
              <div className="w-px h-24 bg-black/10"></div>
              <p className="text-2xl text-text-secondary font-medium tracking-tight opacity-70 max-w-lg leading-snug">
                The next generation scholarly ecosystem for tracking attendance, learning assets, and academic trajectory.
              </p>
            </div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2 }}
          className="absolute right-0 bottom-0 w-[90%] opacity-[0.03] pointer-events-none"
        >
          <img 
            src="/brain/5c9ed43b-af94-41c0-b596-91f80f81f8f4/university_campus_silhouette_1778083249692.png" 
            alt="University" 
            className="w-full h-auto translate-x-20 translate-y-20"
          />
        </motion.div>

        <div className="z-10 flex gap-12 text-[10px] font-black uppercase tracking-[0.4em] text-text-tertiary">
          <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-success"></div> Secure Authentication</span>
          <span>v2.8.5.L</span>
          <span>© 2026 KineticForge Global</span>
        </div>
      </div>

      {/* RIGHT SECTION: Login Form (40%) */}
      <div className="flex-1 flex items-center justify-center p-8 md:p-24 z-20">
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-[540px] bg-white/40 backdrop-blur-3xl border border-white p-16 md:p-20 shadow-premium rounded-[64px] relative"
        >
          <div className="absolute -top-12 -left-12 w-24 h-24 bg-primary-indigo/10 rounded-full blur-3xl animate-pulse"></div>
          
          <div className="mb-16">
            <h3 className="text-4xl font-black text-text-primary tracking-tighter mb-3">Initiate Link</h3>
            <p className="text-text-secondary font-medium tracking-tight opacity-60 text-lg">Enter your credentials to access your node.</p>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-black/5 p-1.5 rounded-[28px] mb-12 relative border border-black/5">
            <button 
              onClick={() => setActiveTab('mentor')}
              className={`flex-1 py-5 text-xs font-black uppercase tracking-[0.2em] transition-all z-10 ${activeTab === 'mentor' ? 'text-primary-indigo' : 'text-text-secondary hover:text-text-primary'}`}
            >
              Command
            </button>
            <button 
              onClick={() => setActiveTab('student')}
              className={`flex-1 py-5 text-xs font-black uppercase tracking-[0.2em] transition-all z-10 ${activeTab === 'student' ? 'text-primary-indigo' : 'text-text-secondary hover:text-text-primary'}`}
            >
              Operator
            </button>
            <motion.div 
              layoutId="activeTab"
              animate={{ x: activeTab === 'mentor' ? '0%' : '100%' }}
              className="absolute inset-y-1.5 left-1.5 w-[calc(50%-6px)] bg-white rounded-[24px] shadow-premium z-0"
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab + (needsPasswordChange ? '-reset' : '-login')}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              {needsPasswordChange ? (
                <form onSubmit={handlePasswordChange} className="space-y-10">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.25em] ml-2">New Protocol Key</label>
                    <div className="relative group">
                      <input 
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-white border border-black/5 rounded-[28px] p-8 pr-16 text-xl font-black text-text-primary placeholder:text-black/5 outline-none focus:border-primary-indigo focus:shadow-premium transition-all"
                        placeholder="••••••••"
                      />
                      <Lock className="absolute right-8 top-1/2 -translate-y-1/2 text-text-tertiary opacity-20" size={24} />
                    </div>
                  </div>
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full py-8 bg-gradient-to-r from-primary-indigo to-primary-dark text-white rounded-[32px] font-black text-xs uppercase tracking-[0.3em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-premium"
                  >
                    {loading ? 'Re-writing...' : 'Secure Node'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-10">
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.25em] ml-2">
                        {activeTab === 'mentor' ? 'Command Email' : 'Operator USN'}
                      </label>
                      <div className="relative group">
                        <input 
                          type={activeTab === 'mentor' ? 'email' : 'text'}
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          className="w-full bg-white border border-black/5 rounded-[28px] p-8 pr-16 text-xl font-black text-text-primary placeholder:text-black/5 outline-none focus:border-primary-indigo focus:shadow-premium transition-all"
                          placeholder={activeTab === 'mentor' ? "mentor@forge.node" : "4SH24CS001"}
                        />
                        <Mail className="absolute right-8 top-1/2 -translate-y-1/2 text-text-tertiary opacity-20" size={24} />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center px-2">
                        <label className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.25em]">Access Key</label>
                        <button type="button" className="text-[10px] font-black text-primary-indigo hover:opacity-70 tracking-[0.2em] uppercase">Loss Protocol?</button>
                      </div>
                      <div className="relative group">
                        <input 
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full bg-white border border-black/5 rounded-[28px] p-8 pr-16 text-xl font-black text-text-primary placeholder:text-black/5 outline-none focus:border-primary-indigo focus:shadow-premium transition-all"
                          placeholder="••••••••"
                        />
                        <Lock className="absolute right-8 top-1/2 -translate-y-1/2 text-text-tertiary opacity-20" size={24} />
                      </div>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full py-8 bg-gradient-to-r from-primary-indigo to-primary-dark text-white rounded-[32px] font-black text-xs uppercase tracking-[0.3em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-premium"
                  >
                    {loading ? 'Authenticating...' : 'Sign In'}
                  </button>

                  {error && (
                    <motion.p 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-danger text-[10px] text-center font-black uppercase tracking-[0.3em]"
                    >
                      {error}
                    </motion.p>
                  )}
                </form>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-16 flex items-center justify-center gap-4 text-text-tertiary opacity-40">
            <div className="w-12 h-px bg-black/10"></div>
            <p className="text-[10px] font-black uppercase tracking-[0.4em]">ForgeShield v2.8</p>
            <div className="w-12 h-px bg-black/10"></div>
          </div>
        </motion.div>
      </div>

      {/* Full Screen Background Texture */}
      <div className="absolute inset-0 -z-40 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#6366F1 1px, transparent 1px)', backgroundSize: '48px 48px' }}></div>
    </div>
  );
}
