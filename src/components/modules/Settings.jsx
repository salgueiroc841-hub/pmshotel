
import React, { useState, useEffect, useCallback } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Save, Building, Users, Shield, Plus, Printer, X, Lock, CreditCard, Trash2 } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import { supabase } from '@/lib/customSupabaseClient';

    const ALL_MODULES = [
      'dashboard', 'rooms', 'reservations', 'guests', 'room-charges', 'pos', 
      'accounts-receivable', 'inventory', 'invoicing', 'payroll', 'cash-closing', 'expenses',
      'integrations', 'settings'
    ];

    const UserModal = ({ user, onClose, onSave }) => {
        const [formData, setFormData] = useState({
            email: '', name: '', password: '', pin: '', role: 'user', permissions: []
        });

        useEffect(() => {
            if (user) {
                setFormData({
                    email: user.email || '',
                    name: user.name || '',
                    pin: user.pin || '',
                    role: user.role || 'user',
                    permissions: user.permissions || [],
                    password: ''
                });
            }
        }, [user]);

        const handlePermissionToggle = (module) => {
            setFormData(prev => ({
                ...prev,
                permissions: prev.permissions.includes(module)
                    ? prev.permissions.filter(p => p !== module)
                    : [...prev.permissions, module]
            }));
        };

        const handleSubmit = (e) => {
            e.preventDefault();
            let userDataToSave = {...formData};
            if (userDataToSave.role === 'admin') {
                userDataToSave.permissions = ALL_MODULES;
            }
            onSave(userDataToSave, user?.user_id);
        };

        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
                    <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
                        <h3 className="text-xl font-bold">{user ? 'Editar Usuario' : 'Nuevo Usuario'}</h3>
                        <Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5" /></Button>
                    </div>
                    <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto">
                        <div className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div><label className="label-form">Nombre Completo</label><input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="input-field" required /></div>
                                <div><label className="label-form">Email (para login)</label><input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="input-field" required disabled={!!user} /></div>
                                <div><label className="label-form">Contraseña</label><div className="relative"><Lock className="icon-input" /><input type="password" placeholder={user ? 'Dejar en blanco para no cambiar' : ''} onChange={e => setFormData({ ...formData, password: e.target.value })} className="input-field pl-10" required={!user} /></div></div>
                                <div><label className="label-form">PIN de 4 dígitos</label><div className="relative"><Lock className="icon-input" /><input type="text" maxLength="4" value={formData.pin} onChange={e => setFormData({ ...formData, pin: e.target.value })} className="input-field pl-10" required /></div></div>
                                <div><label className="label-form">Rol</label><select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} className="input-field"><option value="admin">Administrador</option><option value="user">Usuario</option></select></div>
                            </div>
                            {formData.role === 'user' && (
                                <div>
                                    <h4 className="font-semibold mb-3">Permisos de Módulos</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                        {ALL_MODULES.filter(m => m !== 'settings').map(mod => (
                                            <label key={mod} className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                                                <input type="checkbox" checked={formData.permissions.includes(mod)} onChange={() => handlePermissionToggle(mod)} className="w-4 h-4 accent-[#0057B7]" />
                                                <span className="text-sm capitalize">{mod.replace(/-/g, ' ')}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="p-6 bg-gray-50 sticky bottom-0 border-t flex justify-end gap-3"><Button type="button" variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" className="btn-primary">Guardar Usuario</Button></div>
                    </form>
                </motion.div>
            </div>
        );
    };

    const Settings = () => {
      const [activeTab, setActiveTab] = useState('general');
      const [users, setUsers] = useState([]);
      const [showUserModal, setShowUserModal] = useState(false);
      const [editingUser, setEditingUser] = useState(null);
      const [paymentMethods, setPaymentMethods] = useState([]);
      const [newMethod, setNewMethod] = useState('');
      const [printerConfig, setPrinterConfig] = useState({ kitchen: '', cash: '', type: 'network' });
    
      const fetchUsers = useCallback(async () => {
        const { data, error } = await supabase.from('employees').select('*, users(email)');
        if (error) {
            toast({ title: "Error", description: "No se pudieron cargar los usuarios.", variant: "destructive" });
        } else {
            const formattedUsers = data.map(emp => ({ ...emp, email: emp.users?.email }));
            setUsers(formattedUsers);
        }
      }, []);

      useEffect(() => {
        fetchUsers();
        const storedMethods = localStorage.getItem('pms_payment_methods');
        setPaymentMethods(storedMethods ? JSON.parse(storedMethods) : ['Efectivo', 'Tarjeta']);
        const storedPrinters = localStorage.getItem('pms_printer_config');
        if (storedPrinters) setPrinterConfig(JSON.parse(storedPrinters));
      }, [fetchUsers]);

      const handleSave = () => {
        localStorage.setItem('pms_printer_config', JSON.stringify(printerConfig));
        toast({ title: "Configuración guardada", description: "Los cambios han sido guardados exitosamente" });
      };

      const handleOpenUserModal = (user = null) => {
        setEditingUser(user);
        setShowUserModal(true);
      };

      const handleSaveUser = async (userData, userId) => {
        const { name, pin, role, permissions, email, password } = userData;
        
        if (userId) { // Editing user
            if (password) {
                const { error: authError } = await supabase.auth.admin.updateUserById(userId, { password });
                if (authError) { toast({ title: "Error", description: `No se pudo actualizar la contraseña: ${authError.message}`, variant: "destructive" }); return; }
            }
            const { error: dbError } = await supabase.from('employees').update({ name, pin, role, permissions }).eq('user_id', userId);
            if (dbError) { toast({ title: "Error", description: `No se pudo actualizar el empleado: ${dbError.message}`, variant: "destructive" }); return; }
            toast({ title: 'Usuario actualizado' });
        } else { // Creating new user
            const { data: { user }, error: authError } = await supabase.auth.signUp({ email, password });
            if (authError) { toast({ title: "Error", description: `No se pudo crear el usuario: ${authError.message}`, variant: "destructive" }); return; }
            
            const { error: dbError } = await supabase.from('employees').insert({ user_id: user.id, name, pin, role, permissions });
            if (dbError) { toast({ title: "Error", description: `No se pudo crear el perfil de empleado: ${dbError.message}`, variant: "destructive" }); return; }
            toast({ title: 'Usuario creado' });
        }
        
        setShowUserModal(false);
        setEditingUser(null);
        fetchUsers();
      };

      const handleAddMethod = () => {
        if(newMethod && !paymentMethods.includes(newMethod)) {
            const updatedMethods = [...paymentMethods, newMethod];
            setPaymentMethods(updatedMethods);
            localStorage.setItem('pms_payment_methods', JSON.stringify(updatedMethods));
            setNewMethod('');
            toast({ title: "Método de pago agregado" });
        }
      };

      const handleDeleteMethod = (methodToDelete) => {
          if(methodToDelete === 'Efectivo' || methodToDelete === 'Tarjeta') {
              toast({ title: "Acción no permitida", description: "No se pueden eliminar los métodos de pago por defecto.", variant: 'destructive'});
              return;
          }
        const updatedMethods = paymentMethods.filter(m => m !== methodToDelete);
        setPaymentMethods(updatedMethods);
        localStorage.setItem('pms_payment_methods', JSON.stringify(updatedMethods));
        toast({ title: "Método de pago eliminado" });
      };
    
      const tabs = [
        { id: 'general', label: 'General', icon: Building },
        { id: 'users', label: 'Usuarios y Roles', icon: Users },
        { id: 'payment', label: 'Métodos de Pago', icon: CreditCard },
        { id: 'printer', label: 'Impresoras', icon: Printer },
        { id: 'security', label: 'Seguridad', icon: Shield }
      ];
    
      return (
        <>
        <div className="space-y-6">
          <div><h2 className="text-3xl font-bold text-gray-900">Configuración</h2><p className="text-gray-600 mt-1">Administra las preferencias del sistema</p></div>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1"><div className="card space-y-2">{tabs.map((tab) => { const Icon = tab.icon; return (<button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${ activeTab === tab.id ? 'bg-[#0057B7] text-white' : 'text-gray-700 hover:bg-gray-100' }`}><Icon className="w-5 h-5" /><span className="font-medium">{tab.label}</span></button>);})}</div></div>
            <div className="lg:col-span-3"><div className="card">
                {activeTab === 'general' && (<div className="space-y-6"><h3 className="text-xl font-bold text-gray-900">Configuración General</h3><div><label className="label-form">Nombre del Hotel</label><input type="text" defaultValue="Hotel Paradise" className="input-field"/></div><div><label className="label-form">Dirección</label><input type="text" defaultValue="Av. Principal 123" className="input-field"/></div><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div><label className="label-form">Teléfono</label><input type="tel" defaultValue="+1234567890" className="input-field"/></div><div><label className="label-form">Email</label><input type="email" defaultValue="info@hotelparadise.com" className="input-field"/></div></div><div><label className="label-form">Zona Horaria</label><select className="input-field"><option>GMT-5 (América/Bogotá)</option></select></div></div>)}
                {activeTab === 'users' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center"><h3 className="text-xl font-bold text-gray-900">Usuarios y Roles</h3><Button onClick={() => handleOpenUserModal()} className="btn-primary flex items-center space-x-2"><Plus className="w-4 h-4" /><span>Nuevo Usuario</span></Button></div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead><tr className="border-b"><th className="th-cell">Nombre</th><th className="th-cell">Email</th><th className="th-cell">Rol</th><th className="th-cell">Acciones</th></tr></thead>
                            <tbody>{users.map(user => (<tr key={user.id} className="border-b"><td className="td-cell">{user.name}</td><td className="td-cell">{user.email}</td><td className="td-cell capitalize">{user.role}</td><td className="td-cell"><Button variant="outline" size="sm" onClick={() => handleOpenUserModal(user)}>Editar</Button></td></tr>))}</tbody>
                        </table>
                    </div>
                  </div>
                )}
                {activeTab === 'payment' && (
                    <div className="space-y-6">
                        <h3 className="text-xl font-bold text-gray-900">Métodos de Pago</h3>
                        <div className="flex gap-2">
                            <input type="text" value={newMethod} onChange={e => setNewMethod(e.target.value)} placeholder="Nombre del nuevo método" className="input-field" />
                            <Button onClick={handleAddMethod} className="btn-primary"><Plus className="w-4 h-4 mr-2"/>Agregar</Button>
                        </div>
                        <div className="space-y-2">
                            {paymentMethods.map(method => (
                                <div key={method} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <span className="font-medium">{method}</span>
                                    <Button onClick={() => handleDeleteMethod(method)} variant="ghost" size="icon" className="text-red-500 hover:bg-red-100 hover:text-red-600"><Trash2 className="w-4 h-4"/></Button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {activeTab === 'printer' && (<div className="space-y-6"><h3 className="text-xl font-bold text-gray-900">Configuración de Impresora Térmica</h3><p className="text-gray-600">Configura las impresoras para comandas y recibos.</p><div><label className="label-form">Impresora de Cocina (Comandas)</label><input type="text" value={printerConfig.kitchen} onChange={e => setPrinterConfig({...printerConfig, kitchen: e.target.value})} placeholder="Ej: 192.168.1.100" className="input-field"/></div><div><label className="label-form">Impresora de Caja (Recibos)</label><input type="text" value={printerConfig.cash} onChange={e => setPrinterConfig({...printerConfig, cash: e.target.value})} placeholder="Ej: Epson TM-T20II" className="input-field"/></div><div><label className="label-form">Tipo de Conexión</label><select value={printerConfig.type} onChange={e => setPrinterConfig({...printerConfig, type: e.target.value})} className="input-field"><option value="network">Red (IP)</option><option value="usb">USB (Nombre del dispositivo)</option></select></div><p className="text-xs text-gray-500">Nota: La conexión directa a impresoras desde la web es compleja y puede requerir software adicional (bridge). Esta configuración guarda tus preferencias.</p></div>)}
                {activeTab === 'security' && (<div className="space-y-6"><h3 className="text-xl font-bold text-gray-900">Seguridad</h3><div className="space-y-4"><label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"><input type="checkbox" className="w-5 h-5 accent-[#0057B7]" /><span className="text-gray-700">Requerir autenticación de dos factores</span></label><label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"><input type="checkbox" defaultChecked className="w-5 h-5 accent-[#0057B7]" /><span className="text-gray-700">Registrar auditoría de acciones críticas</span></label></div></div>)}
                <div className="pt-6 border-t border-gray-200 mt-6"><Button onClick={handleSave} className="btn-primary flex items-center space-x-2"><Save className="w-4 h-4" /><span>Guardar Cambios</span></Button></div>
            </div></div>
          </div>
        </div>
        <AnimatePresence>
            {showUserModal && <UserModal user={editingUser} onClose={() => setShowUserModal(false)} onSave={handleSaveUser} />}
        </AnimatePresence>
        </>
      );
    };
    
    export default Settings;
