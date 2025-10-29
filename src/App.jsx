
    import React, { useState, useEffect } from 'react';
    import { Helmet } from 'react-helmet';
    import { motion, AnimatePresence } from 'framer-motion';
    import Sidebar from '@/components/layout/Sidebar';
    import Header from '@/components/layout/Header';
    import Dashboard from '@/components/modules/Dashboard';
    import Rooms from '@/components/modules/Rooms';
    import Reservations from '@/components/modules/Reservations';
    import RoomCharges from '@/components/modules/RoomCharges';
    import AccountsReceivable from '@/components/modules/AccountsReceivable';
    import Inventory from '@/components/modules/Inventory';
    import POS from '@/components/modules/POS';
    import Invoicing from '@/components/modules/Invoicing';
    import Payroll from '@/components/modules/Payroll';
    import Integrations from '@/components/modules/Integrations';
    import Settings from '@/components/modules/Settings';
    import Guests from '@/components/modules/Guests';
    import Login from '@/components/auth/Login';
    import CashClosing from '@/components/modules/CashClosing';
    import Expenses from '@/components/modules/Expenses';
    import { Toaster } from '@/components/ui/toaster';
    import { useAuth } from '@/contexts/SupabaseAuthContext';

    function App() {
      const { user, signOut, loading } = useAuth();
      const [activeModule, setActiveModule] = useState('dashboard');
      const [sidebarOpen, setSidebarOpen] = useState(true);
      const [availableModules, setAvailableModules] = useState([]);

      useEffect(() => {
        if (user) {
           setAvailableModules([
            'dashboard', 'rooms', 'reservations', 'guests', 'room-charges', 'pos', 
            'accounts-receivable', 'inventory', 'invoicing', 'payroll', 'cash-closing', 'expenses',
            'integrations', 'settings'
          ]);
        } else {
            setAvailableModules([]);
        }
      }, [user]);

      useEffect(() => {
        if (user && !availableModules.includes(activeModule)) {
          setActiveModule('dashboard');
        }
      }, [user, availableModules, activeModule]);

      const renderModule = () => {
        if (!user) {
            return <Login />;
        }
        if(!availableModules.includes(activeModule)) {
          return <Dashboard />;
        }
        switch (activeModule) {
          case 'dashboard':
            return <Dashboard />;
          case 'rooms':
            return <Rooms />;
          case 'reservations':
            return <Reservations />;
          case 'guests':
            return <Guests />;
          case 'room-charges':
            return <RoomCharges />;
          case 'pos':
            return <POS />;
          case 'accounts-receivable':
            return <AccountsReceivable />;
          case 'inventory':
            return <Inventory />;
          case 'invoicing':
            return <Invoicing />;
          case 'payroll':
            return <Payroll setActiveModule={setActiveModule} />;
          case 'cash-closing':
            return <CashClosing />;
          case 'expenses':
            return <Expenses />;
          case 'integrations':
            return <Integrations />;
          case 'settings':
            return <Settings />;
          default:
            return <Dashboard />;
        }
      };
      
      if (loading) {
         return <div className="fixed inset-0 flex justify-center items-center bg-gray-100 z-[100]">Cargando Sistema...</div>;
      }

      if (!user) {
        return (
          <>
            <Helmet>
              <title>Login - PMS Hotelero</title>
              <meta name="description" content="Sistema de gestión hotelera profesional" />
            </Helmet>
            <Login />
            <Toaster />
          </>
        );
      }

      return (
        <>
          <Helmet>
            <title>PMS Hotelero - Sistema de Gestión</title>
            <meta name="description" content="Sistema completo de gestión hotelera con módulos de reservas, POS, facturación y más" />
          </Helmet>
          
          <div className="flex h-screen bg-gray-50 overflow-hidden">
            <Sidebar 
              activeModule={activeModule} 
              setActiveModule={setActiveModule}
              isOpen={sidebarOpen}
              setIsOpen={setSidebarOpen}
              availableModules={availableModules}
            />
            
            <div className="flex-1 flex flex-col overflow-hidden">
              <Header 
                user={user} 
                onLogout={signOut}
                toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
              />
              
              <main className="flex-1 overflow-y-auto p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeModule}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    {renderModule()}
                  </motion.div>
                </AnimatePresence>
              </main>
            </div>
          </div>
          
          <Toaster />
        </>
      );
    }
    
    export default App;
  