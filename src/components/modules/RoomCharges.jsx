
import React, { useState, useEffect, useCallback } from 'react';
    import { motion } from 'framer-motion';
    import { Search, Clock } from 'lucide-react';
    import { supabase } from '@/lib/customSupabaseClient';
    import { toast } from '@/components/ui/use-toast';

    const RoomCharges = () => {
      const [charges, setCharges] = useState([]);
      const [searchTerm, setSearchTerm] = useState('');
      const [filterStatus, setFilterStatus] = useState('all');
      const [loading, setLoading] = useState(true);
      const [activeShift, setActiveShift] = useState(null);

      const loadData = useCallback(async () => {
        setLoading(true);
        const storedRegister = JSON.parse(localStorage.getItem('pms_cash_register'));
        setActiveShift(storedRegister);

        let query = supabase.from('room_charges').select('*');
        if (storedRegister && storedRegister.status === 'open') {
            query = query.gte('date_time', storedRegister.openTime);
        } else {
            // If no shift is open, maybe show last 24h? For now, show all.
        }
        
        const { data, error } = await query.order('date_time', { ascending: false });
        if (error) {
            toast({ title: "Error", description: "No se pudieron cargar los cargos.", variant: "destructive" });
        } else {
            setCharges(data);
        }
        setLoading(false);
      }, []);

      useEffect(() => {
        loadData();
        window.addEventListener('storage', loadData);
        return () => window.removeEventListener('storage', loadData);
      }, [loadData]);

      const filteredCharges = charges.filter(charge =>
        (charge.room_id.toString().includes(searchTerm) || charge.description.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (filterStatus === 'all' || charge.status === filterStatus)
      );
      
      const groupedCharges = filteredCharges.reduce((acc, charge) => {
          (acc[charge.room_id] = acc[charge.room_id] || []).push(charge);
          return acc;
      }, {});

      const totalPending = charges.filter(c => c.status === 'pending').reduce((sum, c) => sum + c.total, 0);
      const totalPaid = charges.filter(c => c.status === 'paid').reduce((sum, c) => sum + c.total, 0);

      return (
        <div className="space-y-6">
          <div><h2 className="text-3xl font-bold text-gray-900">Folio de Cuentas de Habitación</h2>
          {activeShift ? <p className="text-gray-600 mt-1">Mostrando cargos para el turno actual.</p> : <p className="text-yellow-600 mt-1">No hay un turno de caja activo. Mostrando todos los cargos históricos.</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card bg-yellow-50 border-yellow-200"><p className="text-sm text-yellow-800 mb-2">Total Pendiente por Cobrar (Turno)</p><p className="text-3xl font-bold text-yellow-900">${totalPending.toLocaleString('en-US', {minimumFractionDigits: 2})}</p></div>
            <div className="card bg-green-50 border-green-200"><p className="text-sm text-green-800 mb-2">Total Cobrado (Turno)</p><p className="text-3xl font-bold text-green-900">${totalPaid.toLocaleString('en-US', {minimumFractionDigits: 2})}</p></div>
          </div>
          
          <div className="card">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 mb-6">
                <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" placeholder="Buscar por habitación o descripción..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10"/></div>
                <div className="flex items-center space-x-4">
                    <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field"><option value="all">Todos</option><option value="pending">Pendientes</option><option value="paid">Pagadas</option></select>
                </div>
            </div>

            <div className="space-y-6">
                {loading && <p className="text-center text-gray-500 py-8">Cargando cargos...</p>}
                {!loading && Object.keys(groupedCharges).map(roomId => {
                    const roomChargesList = groupedCharges[roomId];
                    const totalRoomPending = roomChargesList.filter(c=>c.status==='pending').reduce((s, c) => s + c.total, 0);
                    return (
                        <motion.div key={roomId} layout className="bg-gray-50 rounded-xl border p-4">
                            <h3 className="font-bold text-lg text-gray-800 mb-3">Habitación #{roomId}</h3>
                            <div className="space-y-2">
                            {roomChargesList.map(charge => (
                                <div key={charge.id} className={`flex justify-between items-center p-3 rounded-lg ${charge.status === 'paid' ? 'bg-green-100' : 'bg-white'}`}>
                                    <div>
                                        <p className="font-medium">{charge.description}</p>
                                        <p className="text-xs text-gray-500">{new Date(charge.date_time).toLocaleString()}</p>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                      <p className="font-bold">${charge.total.toFixed(2)}</p>
                                      {charge.status === 'paid' 
                                          ? <span className="badge badge-success">Pagado ({charge.payment_method})</span>
                                          : <span className="badge badge-warning">Pendiente</span>
                                      }
                                    </div>
                                </div>
                            ))}
                            </div>
                            {totalRoomPending > 0 && 
                                <div className="mt-4 pt-3 border-t flex justify-end">
                                    <p className="font-bold text-red-600">Saldo Pendiente: ${totalRoomPending.toFixed(2)}</p>
                                </div>
                            }
                        </motion.div>
                    )
                })}
                 {!loading && Object.keys(groupedCharges).length === 0 && <p className="text-center text-gray-500 py-8">No se encontraron cargos para el turno actual.</p>}
            </div>
          </div>
        </div>
      );
    };

    export default RoomCharges;
