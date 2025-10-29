
    import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
    import { supabase } from '@/lib/customSupabaseClient';
    import { useToast } from '@/components/ui/use-toast';
    
    const AuthContext = createContext(undefined);
    
    export const AuthProvider = ({ children }) => {
      const { toast } = useToast();
      const [user, setUser] = useState(null);
      const [session, setSession] = useState(null);
      const [loading, setLoading] = useState(true);
    
      const handleSession = useCallback(async (session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }, []);
    
      useEffect(() => {
        const getSession = async () => {
          const { data: { session } } = await supabase.auth.getSession();
          handleSession(session);
        };
        getSession();
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
          handleSession(session);
        });
        return () => subscription.unsubscribe();
      }, [handleSession]);
    
      const signUp = useCallback(async (email, password, options) => {
        const { error } = await supabase.auth.signUp({ email, password, options });
        if (error) { toast({ variant: "destructive", title: "Sign up Failed", description: error.message || "Something went wrong" }); }
        return { error };
      }, [toast]);
    
      const signIn = useCallback(async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) { toast({ variant: "destructive", title: "Sign in Failed", description: error.message || "Something went wrong" }); }
        return { error };
      }, [toast]);
    
      const signInWithPin = useCallback(async (pin) => {
        const { data: employee, error: employeeError } = await supabase
          .from('employees')
          .select('users(email)')
          .eq('pin', pin)
          .single();

        if (employeeError || !employee || !employee.users) {
            const err = { message: "PIN inválido o no encontrado." };
            toast({ variant: "destructive", title: "Error de PIN", description: err.message });
            return { error: err };
        }

        // This is a placeholder for a more secure PIN login flow (e.g., custom auth with a serverless function)
        // For now, it shows an error as it's not securely implemented client-side.
        toast({ title: 'Función no implementada', description: 'El inicio de sesión por PIN no está implementado de forma segura. Por favor, use email y contraseña.', variant: 'destructive' });
        return { error: { message: 'PIN login not securely implemented.' } };

      }, [toast]);
    
      const signOut = useCallback(async () => {
        const { error } = await supabase.auth.signOut();
        if (error) { toast({ variant: "destructive", title: "Sign out Failed", description: error.message || "Something went wrong" }); }
        return { error };
      }, [toast]);
    
      const value = useMemo(() => ({ user, session, loading, signUp, signIn, signOut, signInWithPin }), [user, session, loading, signUp, signIn, signOut, signInWithPin]);
    
      return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
    };
    
    export const useAuth = () => {
      const context = useContext(AuthContext);
      if (context === undefined) { throw new Error('useAuth must be used within an AuthProvider'); }
      return context;
    };
  