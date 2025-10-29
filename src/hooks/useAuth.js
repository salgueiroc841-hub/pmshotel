
    import { useState, useEffect } from 'react';
    import { supabase } from '@/lib/customSupabaseClient';
    
    const ALL_MODULES = [
      'dashboard', 'rooms', 'reservations', 'guests', 'room-charges', 'pos', 
      'accounts-receivable', 'inventory', 'invoicing', 'payroll', 'cash-closing', 'expenses',
      'integrations', 'settings'
    ];
    
    const useAuth = () => {
      const [user, setUser] = useState(null);
      const [availableModules, setAvailableModules] = useState([]);
    
      useEffect(() => {
        const getSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setUser(session?.user ?? null);
            if (session?.user) {
                // In a real app, you'd fetch roles/permissions here.
                // For now, giving all access.
                setAvailableModules(ALL_MODULES);
            }
        };
        getSession();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          setUser(session?.user ?? null);
           if (session?.user) {
                setAvailableModules(ALL_MODULES);
            } else {
                setAvailableModules([]);
            }
        });

        return () => subscription.unsubscribe();
      }, []);
    
      const login = async (credentials) => {
        const { user, error } = await supabase.auth.signInWithPassword(credentials);
        if (error) return { error };
        setUser(user);
        // Again, fetch permissions here for a real app.
        setAvailableModules(ALL_MODULES);
        return { user };
      };
    
      const logout = async () => {
        await supabase.auth.signOut();
        setUser(null);
        setAvailableModules([]);
      };
    
      return { user, login, logout, availableModules, ALL_MODULES };
    };
    
    export { useAuth, ALL_MODULES };
  