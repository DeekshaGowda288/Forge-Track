import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null); // The public.users row
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // FOR DEMO: Set a dummy session and user immediately
    const dummyUser = {
      id: 'demo-user-id',
      display_name: 'Admin Mentor',
      email: 'mentor@forgetrack.demo',
      role: 'mentor',
      avatar_url: null
    };

    const dummySession = {
      user: dummyUser,
      access_token: 'demo-token',
      expires_at: Math.floor(Date.now() / 1000) + 3600
    };

    setSession(dummySession);
    setUser(dummyUser);
    setLoading(false);

    // We still keep the listeners but they won't interfere much with the dummy state
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        setSession(session);
        fetchUserProfile(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId) => {
    if (userId === 'demo-user-id') return; // Skip for demo user
    
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
        
      if (error) {
        console.error("Error fetching user profile:", error);
      } else {
        setUser(data);
      }
    } catch (err) {
      console.error("Failed to fetch profile", err);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    // For demo, we just clear the local state
    setSession(null);
    setUser(null);
    // Also try to sign out from supabase if possible
    await supabase.auth.signOut();
  };

  const value = {
    session,
    user,
    role: user?.role || 'mentor', // Default to mentor for demo
    loading,
    signOut
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );

}

export const useAuth = () => {
  return useContext(AuthContext);
};
