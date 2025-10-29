
        import React, { useState, useEffect, useCallback } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Plus, Search, Bed, Users, Edit, LogIn, LogOut, Receipt, Sparkles, Printer, FilePlus, Coins, Building, CalendarCheck, RotateCcw } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import RoomModal from '@/components/rooms/RoomModal';
    import CheckinModal from '@/components/rooms/CheckinModal';
    import PrintChargesModal from '@/components/rooms/PrintChargesModal';
    import AddExtraChargeModal from '@/components/rooms/AddExtraChargeModal';
    import SettleBillModal from '@/components/rooms/SettleBillModal';
    import { supabase } from '@/lib/customSupabaseClient';
    import { useAuth } from '@/contexts/SupabaseAuthContext';

    const Rooms = () => {
      const { user } = useAuth();
      const [rooms, setRooms] = useState([]);
      const [reservations, setReservations] = useState([]);
      const [roomCharges, setRoomCharges] = useState([]);
      const [searchTerm, setSearchTerm] = useState('');
      const [filterStatus, setFilterStatus] = useState('all');
      const [showRoomModal, setShowRoomModal] = useState(false);
      const [showCheckinModal, setShowCheckinModal] = useState(false);
      const [showPrintModal, setShowPrintModal] = useState(false);
      const [showExtraChargeModal, setShowExtraChargeModal] = useState(false);
      const [showSettleBillModal, setShowSettleBillModal] = useState(false);
      const [editingRoom, setEditingRoom] = useState(null);
      const [roomToInteract, setRoomToInteract] = useState(null);
      const [checkinReservation, setCheckinReservation] = useState(null);
      const [loading, setLoading] = useState(true);

      const loadData = useCallback(async () => {
        setLoading(true);
        const { data: roomsData, error: roomsError } = await supabase.from('rooms').select('*').order('number');
        if (roomsError) {
          toast({ title: 'Error al cargar habitaciones', description: roomsError.message, variant: 'destructive' });
        } else {
          setRooms(roomsData || []);
        }

        const { data: reservationsData, error: reservationsError } = await supabase.from('reservations').select('*, guests(*)');
        if (reservationsError) {
          toast({ title: 'Error al cargar reservas', variant: 'destructive' });
        } else {
          setReservations(reservationsData.map(r => ({...r, guestName: r.guests?.full_name || 'Huésped' })) || []);
        }

        const { data: chargesData, error: chargesError } = await supabase.from('room_charges').select('*');
        if (chargesError) {
          toast({ title: 'Error al cargar cargos', variant: 'destructive' });
        } else {
          setRoomCharges(chargesData || []);
        }
        setLoading(false);
      }, []);

      useEffect(() => {
        loadData();
        const roomsSubscription = supabase.channel('public:rooms').on('postgres_changes', { event: '*', schema: 'public', table: 'rooms' }, loadData).subscribe();
        const reservationsSubscription = supabase.channel('public:reservations').on('postgres_changes', { event: '*', schema: 'public', table: 'reservations' }, loadData).subscribe();
        const chargesSubscription = supabase.channel('public:room_charges').on('postgres_changes', { event: '*', schema: 'public', table: 'room_charges' }, loadData).subscribe();
        
        return () => {
            supabase.removeChannel(roomsSubscription);
            supabase.removeChannel(reservationsSubscription);
            supabase.removeChannel(chargesSubscription);
        };
      }, [loadData]);


      const handleAction = (action, room, reservation = null) => {
        setRoomToInteract(room);
        switch (action) {
          case 'addRoom': setEditingRoom(null); setShowRoomModal(true); break;
          case 'editRoom': setEditingRoom(room); setShowRoomModal(true); break;
          case 'checkin': setCheckinReservation(reservation); setShowCheckinModal(true); break;
          case 'checkout': handleCheckout(room); break;
          case 'finishCleaning': handleFinishCleaning(room); break;
          case 'printCharges': setShowPrintModal(true); break;
          case 'addExtraCharge': 
            if (room.status !== 'occupied') {
                toast({ title: 'Acción no permitida', description: 'Solo se pueden agregar cargos a habitaciones ocupadas.', variant: 'destructive' });
                return;
            }
            setShowExtraChargeModal(true); 
            break;
          case 'settleBill': setShowSettleBillModal(true); break;
        }
      };
      
      const handleCheckout = async (room) => {
        const totalCharges = getRoomTotalCharges(room.number);
        if (totalCharges > 0) {
            toast({ title: "Cuenta Pendiente", description: `La habitación #${room.number} tiene un saldo de $${totalCharges.toFixed(2)}. Debe saldar la cuenta antes.`, variant: "destructive"});
            return;
        }
        
        const { error } = await supabase.from('rooms').update({ status: 'cleaning' }).eq('id', room.id);
        if (error) { toast({ title: 'Error en Check-out', variant: 'destructive' }); return; }

        await supabase.from('reservations').update({ status: 'completed' }).eq('room_number', room.number).eq('status', 'active');
        toast({ title: `Check-out Habitación ${room.number}`, description: "La habitación ahora está en estado de limpieza." });
      };
      
      const handleFinishCleaning = async (room) => {
        const { error } = await supabase.from('rooms').update({ status: 'available' }).eq('id', room.id);
        if (error) { toast({ title: 'Error', variant: 'destructive' }); return; }
        toast({ title: `Habitación ${room.number} Disponible`, description: "El estado de la habitación se ha actualizado a 'Disponible'." });
      };
    
      const handleSaveRoom = async (roomData) => {
        if (editingRoom) {
          const { error } = await supabase.from('rooms').update(roomData).eq('id', editingRoom.id);
          if (error) toast({ title: "Error al actualizar", variant: 'destructive' });
          else toast({ title: "Habitación actualizada" });
        } else {
          const { error } = await supabase.from('rooms').insert(roomData);
          if (error) toast({ title: "Error al crear", variant: 'destructive' });
          else toast({ title: "Habitación creada" });
        }
        setShowRoomModal(false);
      };
      
      const handleProcessCheckin = async (reservationData, clientData, paymentData) => {
        // Find or create guest
        let guestId;
        const { data: existingGuest } = await supabase.from('guests').select('id').eq('id_number', clientData.idNumber).single();
        if (existingGuest) {
            guestId = existingGuest.id;
        } else {
            const { data: newGuest, error: guestError } = await supabase.from('guests').insert({ full_name: clientData.fullName, id_number: clientData.idNumber, email: clientData.email, phone: clientData.phone }).select('id').single();
            if(guestError) { toast({ title: "Error creando huésped", variant: 'destructive' }); return; }
            guestId = newGuest.id;
        }

        // Create or update reservation
        if (checkinReservation) {
            await supabase.from('reservations').update({ status: 'active' }).eq('id', checkinReservation.id);
        } else {
            await supabase.from('reservations').insert({
                ...reservationData,
                room_number: roomToInteract.number,
                guest_id: guestId,
                status: 'active',
                total_amount: reservationData.total,
                balance: reservationData.balance,
            });
        }
        
        await supabase.from('rooms').update({ status: 'occupied', price: reservationData.pricePerNight }).eq('id', roomToInteract.id);
    
        if (paymentData.amount > 0) {
            const transaction = { type: 'Room Payment', description: `Pago Check-in Hab. #${roomToInteract.number}`, amount: paymentData.amount, method: paymentData.method, date: new Date().toISOString(), user: user.email };
            const allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
            localStorage.setItem('pms_transactions', JSON.stringify([...allTransactions, transaction]));
        }
        
        window.dispatchEvent(new Event('storage'));
        setShowCheckinModal(false);
        setCheckinReservation(null);
        toast({ title: "Check-in Exitoso", description: `El cliente ${clientData.fullName} ha sido registrado en la habitación ${roomToInteract.number}.` });
      };
    
      const handleAddExtraCharge = async (chargeData) => {
          const { error } = await supabase.from('room_charges').insert({ room_id: roomToInteract.number, ...chargeData, date_time: new Date().toISOString(), status: 'pending', user_id: user.id });
          if(error) { toast({ title: "Error al agregar cargo", variant: 'destructive' }); return; }
          setShowExtraChargeModal(false);
          toast({ title: "Cargo Extra Agregado", description: `Se agregó un cargo de $${chargeData.total.toFixed(2)} a la habitación #${roomToInteract.number}`});
      };
    
      const handleSettleBill = async (payment) => {
        const { error: updateError } = await supabase.from('room_charges').update({ status: 'paid', payment_method: payment.method }).match({ room_id: roomToInteract.number, status: 'pending' });
        if(updateError) { toast({ title: 'Error al saldar', variant: 'destructive' }); return; }
        
        const transaction = { type: 'Room Charge Payment', description: `Pago Cargos Hab. #${roomToInteract.number}`, amount: payment.amount, method: payment.method, date: new Date().toISOString(), user: user.email };
        const allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
        localStorage.setItem('pms_transactions', JSON.stringify([...allTransactions, transaction]));
        window.dispatchEvent(new Event('storage'));
    
        setShowSettleBillModal(false);
        toast({title: "Cuenta Saldada", description: `Se registró un pago de $${payment.amount.toFixed(2)} para la habitación #${roomToInteract.number}`});
      };
    
      const getStatusColor = (status) => ({'available': 'bg-green-100 text-green-800', 'occupied': 'bg-blue-100 text-blue-800', 'maintenance': 'bg-red-100 text-red-800', 'cleaning': 'bg-yellow-100 text-yellow-800'}[status] || 'bg-gray-100 text-gray-800');
      const getStatusLabel = (status) => ({'available': 'Disponible', 'occupied': 'Ocupada', 'maintenance': 'Mantenimiento', 'cleaning': 'Limpieza'}[status] || status);
    
      const filteredRooms = rooms.filter(room => (room.number.toLowerCase().includes(searchTerm.toLowerCase()) || room.type.toLowerCase().includes(searchTerm.toLowerCase())) && (filterStatus === 'all' || room.status === filterStatus));
      const getRoomTotalCharges = (roomNumber) => roomCharges.filter(c => c.room_id.toString() === roomNumber.toString() && c.status === 'pending').reduce((sum, charge) => sum + charge.total, 0);
    
      const today = new Date().toISOString().split('T')[0];
      const reservationsForToday = reservations.filter(res => res.check_in === today && res.status === 'confirmed');
    
      const roomsByFloor = filteredRooms.reduce((acc, room) => { (acc[room.floor || 'N/A'] = acc[room.floor || 'N/A'] || []).push(room); return acc; }, {});
    
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between"><h2 className="text-3xl font-bold text-gray-900">Gestión de Habitaciones</h2><Button onClick={() => handleAction('addRoom')} className="btn-primary flex items-center space-x-2"><Plus className="w-4 h-4" /><span>Nueva Habitación</span></Button></div>
          
          {reservationsForToday.length > 0 && <div className="card bg-blue-50 border-blue-200"><h3 className="font-bold text-blue-900 mb-3">Llegadas para Hoy</h3><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">{reservationsForToday.map(res => { const room = rooms.find(r => r.number === res.room_number); return (<Button key={res.id} onClick={() => handleAction('checkin', room, res)} className="w-full justify-start h-auto p-3 bg-white border shadow-sm" variant="outline"><CalendarCheck className="w-5 h-5 mr-3 text-blue-600"/><div><p className="font-bold text-left">Hab. #{res.room_number} - {res.guestName}</p><p className="text-xs text-gray-500 font-normal">Saldo: ${(res.balance || 0).toFixed(2)}</p></div></Button>)})}</div></div>}
    
          <div className="card">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 mb-6"><div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" placeholder="Buscar por número o tipo..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10" /></div><div className="flex items-center space-x-4"><select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field"><option value="all">Todos</option><option value="available">Disponible</option><option value="occupied">Ocupada</option><option value="maintenance">Mantenimiento</option><option value="cleaning">Limpieza</option></select></div></div>
            <div className="space-y-8">
              {loading && <div className="text-center p-8">Cargando habitaciones...</div>}
              {!loading && Object.keys(roomsByFloor).sort((a,b) => a - b).map(floor => (<div key={floor}>
                  <div className="flex items-center gap-3 mb-4"><Building className="w-6 h-6 text-gray-500" /><h3 className="text-2xl font-bold text-gray-800">Piso {floor}</h3></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">{roomsByFloor[floor].map((room) => { const totalCharges = getRoomTotalCharges(room.number); return (
                      <motion.div key={room.id} whileHover={{ y: -4 }} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-lg transition-all flex flex-col">
                        <div className="flex items-start justify-between mb-4"><h3 className="text-2xl font-bold text-gray-900">#{room.number}</h3><span className={`badge ${getStatusColor(room.status)}`}>{getStatusLabel(room.status)}</span></div>
                        <div className="space-y-3 mb-4 flex-grow"><div className="flex items-center justify-between text-sm"><div className="flex items-center space-x-2 text-gray-600"><Bed className="w-4 h-4" /><span>{room.type}</span></div><div className="flex items-center space-x-2 text-gray-600"><Users className="w-4 h-4" /><span>{room.capacity} pers.</span></div></div>{totalCharges > 0 && (<div className="flex items-center justify-between bg-red-50 p-2 rounded-lg"><div className="flex items-center space-x-2 text-red-600 font-bold"><Receipt className="w-4 h-4" /><span>Saldo Pendiente:</span></div><span className="text-lg font-bold text-red-600">${totalCharges.toFixed(2)}</span></div>)}</div>
                        <div className="flex items-center flex-wrap gap-2 pt-4 border-t border-gray-100 mt-auto">
                          {room.status === 'available' && <Button onClick={() => handleAction('checkin', room)} className="btn-primary flex-1"><LogIn className="w-4 h-4 mr-2" />Vender / Check-in</Button>}
                          {room.status === 'occupied' && <><Button onClick={() => handleAction('settleBill', room)} className="btn-success flex-1" disabled={totalCharges === 0}><Coins className="w-4 h-4 mr-2" />Cobrar</Button><Button onClick={() => handleAction('addExtraCharge', room)} variant="outline" className="p-2"><FilePlus className="w-4 h-4"/></Button><Button onClick={() => handleAction('printCharges', room)} variant="outline" className="p-2"><Printer className="w-4 h-4"/></Button><Button onClick={() => handleAction('checkout', room)} variant="outline" className="p-2"><LogOut className="w-4 h-4 text-red-600"/></Button></>}
                          {room.status === 'cleaning' && <Button onClick={() => handleAction('finishCleaning', room)} className="btn-success flex-1"><Sparkles className="w-4 h-4 mr-2" />Marcar Disponible</Button>}
                          <Button onClick={() => handleAction('editRoom', room)} variant="outline"><Edit className="w-4 h-4 mr-2" />Editar</Button>
                        </div>
                      </motion.div>
                    )})}</div>
                </div>))}</div>
          </div>
          <AnimatePresence>
            {showRoomModal && <RoomModal room={editingRoom} onClose={() => setShowRoomModal(false)} onSave={handleSaveRoom} />}
            {showCheckinModal && <CheckinModal room={roomToInteract} reservation={checkinReservation} onClose={() => setShowCheckinModal(false)} onSave={handleProcessCheckin} />}
            {showPrintModal && <PrintChargesModal room={roomToInteract} allCharges={roomCharges} onClose={() => setShowPrintModal(false)} />}
            {showExtraChargeModal && <AddExtraChargeModal room={roomToInteract} onClose={() => setShowExtraChargeModal(false)} onSave={handleAddExtraCharge}/>}
            {showSettleBillModal && <SettleBillModal room={roomToInteract} totalAmount={getRoomTotalCharges(roomToInteract?.number)} onClose={() => setShowSettleBillModal(false)} onSave={handleSettleBill}/>}
          </AnimatePresence>
        </div>
      );
    };

    export default Rooms;
      