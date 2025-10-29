
import React, { useState } from 'react';
    import { motion } from 'framer-motion';
    import { Hotel, Lock, User, Keyboard as Keypad } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { useAuth } from '@/contexts/SupabaseAuthContext';
    import { toast } from '@/components/ui/use-toast';
    
    const Login = () => {
      const { signIn, signInWithPin } = useAuth();
      const [loading, setLoading] = useState(false);
      const [credentials, setCredentials] = useState({ email: '', password: '' });
      const [pin, setPin] = useState('');
      const [loginMethod, setLoginMethod] = useState('email');
    
      const handleEmailSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        if (!credentials.email || !credentials.password) {
          toast({ title: "Error de Ingreso", description: "Por favor, ingresa tu email y contraseña.", variant: "destructive" });
          setLoading(false);
          return;
        }
        const { error } = await signIn(credentials.email, credentials.password);
        if (!error) {
           toast({ title: `¡Bienvenido de nuevo!`, description: "Inicio de sesión exitoso." });
        }
        setLoading(false);
      };
    
      const handlePinSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        if (pin.length !== 4) {
            toast({ title: "PIN Inválido", description: "El PIN debe tener 4 dígitos.", variant: "destructive" });
            setLoading(false);
            return;
        }
        const { error } = await signInWithPin(pin);
        if (!error) {
            toast({ title: `¡Bienvenido!`, description: "Inicio de sesión con PIN exitoso." });
        }
        setLoading(false);
      };
    
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0057B7] via-[#0057B7] to-[#003d82] p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
            <div className="bg-white rounded-2xl shadow-2xl p-8">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[#0057B7] rounded-full mb-4"><Hotel className="w-8 h-8 text-white" /></div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">PMS Hotelero</h1>
                <p className="text-gray-600">Sistema de Gestión Integral</p>
              </div>
    
              <div className="flex justify-center mb-6 border border-gray-200 rounded-lg p-1">
                <Button onClick={() => setLoginMethod('email')} variant={loginMethod === 'email' ? 'default' : 'ghost'} className="flex-1">Email y Contraseña</Button>
                <Button onClick={() => setLoginMethod('pin')} variant={loginMethod === 'pin' ? 'default' : 'ghost'} className="flex-1">PIN de Empleado</Button>
              </div>
    
              {loginMethod === 'email' ? (
                <form onSubmit={handleEmailSubmit} className="space-y-6">
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Email</label><div className="relative"><User className="icon-input" /><input type="email" value={credentials.email} onChange={(e) => setCredentials({ ...credentials, email: e.target.value })} className="input-field pl-10" placeholder="Ingresa tu email"/></div></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">Contraseña</label><div className="relative"><Lock className="icon-input" /><input type="password" value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} className="input-field pl-10" placeholder="Ingresa tu contraseña"/></div></div>
                  <Button type="submit" className="w-full btn-primary h-12 text-base" disabled={loading}>{loading ? 'Iniciando...' : 'Iniciar Sesión'}</Button>
                </form>
              ) : (
                <form onSubmit={handlePinSubmit} className="space-y-6">
                  <div><label className="block text-sm font-medium text-gray-700 mb-2">PIN de 4 dígitos</label><div className="relative"><Keypad className="icon-input" /><input type="password" value={pin} onChange={(e) => setPin(e.target.value)} maxLength="4" className="input-field pl-10 text-center tracking-[1em] text-2xl" placeholder="••••"/></div></div>
                  <Button type="submit" className="w-full btn-primary h-12 text-base" disabled={loading}>{loading ? 'Ingresando...' : 'Ingresar con PIN'}</Button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      );
    };
    
    export default Login;
