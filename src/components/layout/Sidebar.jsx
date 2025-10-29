
    import React from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { 
      LayoutDashboard, 
      Hotel, 
      Calendar, 
      Receipt, 
      CreditCard, 
      Package, 
      ShoppingCart, 
      FileText, 
      Users, 
      Settings,
      Plug,
      ChevronLeft,
      ChevronRight,
      Contact,
      Archive,
      ArrowDownCircle,
    } from 'lucide-react';
    
    const Sidebar = ({ activeModule, setActiveModule, isOpen, setIsOpen, availableModules }) => {
      const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'rooms', label: 'Habitaciones', icon: Hotel },
        { id: 'reservations', label: 'Reservas', icon: Calendar },
        { id: 'guests', label: 'Huéspedes', icon: Contact },
        { id: 'room-charges', label: 'Cargos a Habitación', icon: Receipt },
        { id: 'pos', label: 'Punto de Venta', icon: ShoppingCart },
        { id: 'accounts-receivable', label: 'Cuentas por Cobrar', icon: CreditCard },
        { id: 'inventory', label: 'Inventario', icon: Package },
        { id: 'invoicing', label: 'Facturación', icon: FileText },
        { id: 'payroll', label: 'Nómina', icon: Users },
        { id: 'cash-closing', label: 'Cierre de Caja', icon: Archive },
        { id: 'expenses', label: 'Egresos y Gastos', icon: ArrowDownCircle },
        { id: 'integrations', label: 'Integraciones', icon: Plug },
        { id: 'settings', label: 'Configuración', icon: Settings }
      ].filter(item => availableModules.includes(item.id));
    
      return (
        <>
          <AnimatePresence>
            {isOpen && (
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-lg"
              >
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-[#0057B7] rounded-lg flex items-center justify-center">
                        <Hotel className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">PMS</h2>
                        <p className="text-xs text-gray-500">Hotelero</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="lg:hidden p-1 hover:bg-gray-100 rounded"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  </div>
                </div>
    
                <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeModule === item.id;
                    
                    return (
                      <motion.button
                        key={item.id}
                        onClick={() => setActiveModule(item.id)}
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                          isActive
                            ? 'bg-[#0057B7] text-white shadow-md'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="font-medium text-sm">{item.label}</span>
                      </motion.button>
                    );
                  })}
                </nav>
              </motion.aside>
            )}
          </AnimatePresence>
    
          {!isOpen && (
            <button
              onClick={() => setIsOpen(true)}
              className="fixed left-4 top-4 z-50 p-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow"
            >
              <ChevronRight className="w-5 h-5 text-gray-700" />
            </button>
          )}
        </>
      );
    };
    
    export default Sidebar;
  