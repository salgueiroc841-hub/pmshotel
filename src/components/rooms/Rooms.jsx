
import React, { useState, useEffect } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Plus, Search, Bed, Users, DollarSign, Edit, LogIn, LogOut, Receipt, Sparkles, Printer, FilePlus, Coins, Building } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import RoomCalendar from '@/components/rooms/RoomCalendar';
    import RoomModal from '@/components/rooms/RoomModal';
    import CheckinModal from '@/components/rooms/CheckinModal';
    import PrintChargesModal from '@/components/rooms/PrintChargesModal';
    import AddExtraChargeModal from '@/components/rooms/AddExtraChargeModal';
    import SettleBillModal from '@/components/rooms/SettleBillModal';
    
    const Rooms = () => {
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
      const [viewMode, setViewMode] = useState('grid');
    
      const loadData = () => {
        const storedRooms = localStorage.getItem('pms_rooms');
        const initialRooms = storedRooms ? JSON.parse(storedRooms) : [
          { id: 1, number: '101', type: 'Standard', status: 'available', floor: 1, price: 80, capacity: 2, amenities: ['WiFi', 'TV', 'AC'] },
          { id: 2, number: '102', type: 'Standard', status: 'occupied', floor: 1, price: 80, capacity: 2, amenities: ['WiFi', 'TV', 'AC'] },
          { id: 3, number: '201', type: 'Deluxe', status: 'available', floor: 2, price: 120, capacity: 3, amenities: ['WiFi', 'TV', 'AC', 'Minibar'] },
          { id: 4, number: '202', type: 'Deluxe', status: 'maintenance', floor: 2, price: 120, capacity: 3, amenities: ['WiFi', 'TV', 'AC', 'Minibar'] },
          { id: 5, number: '103', type: 'Suite', status: 'occupied', floor: 1, price: 200, capacity: 4, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Jacuzzi'] },
          { id: 6, number: '203', type: 'Suite', status: 'cleaning', floor: 2, price: 200, capacity: 4, amenities: ['WiFi', 'TV', 'AC', 'Minibar', 'Jacuzzi'] }
        ];
        setRooms(initialRooms);
        if (!storedRooms) localStorage.setItem('pms_rooms', JSON.stringify(initialRooms));
    
        const storedReservations = localStorage.getItem('pms_reservations');
        if (storedReservations) setReservations(JSON.parse(storedReservations));
    
        const storedCharges = localStorage.getItem('pms_room_charges');
        if (storedCharges) setRoomCharges(JSON.parse(storedCharges));
      };
    
      useEffect(() => {
        loadData();
        window.addEventListener('storage', loadData);
        return () => window.removeEventListener('storage', loadData);
      }, []);
    
      const saveData = (key, data) => {
        localStorage.setItem(key, JSON.stringify(data));
        window.dispatchEvent(new Event('storage'));
      };
    
      const handleAction = (action, room) => {
        setRoomToInteract(room);
        switch (action) {
          case 'addRoom':
            setEditingRoom(null);
            setShowRoomModal(true);
            break;
          case 'editRoom':
            setEditingRoom(room);
            setShowRoomModal(true);
            break;
          case 'checkin':
            setShowCheckinModal(true);
            break;
          case 'checkout':
            handleCheckout(room);
            break;
          case 'finishCleaning':
            handleFinishCleaning(room);
            break;
          case 'printCharges':
            setShowPrintModal(true);
            break;
          case 'addExtraCharge':
            setShowExtraChargeModal(true);
            break;
          case 'settleBill':
            setShowSettleBillModal(true);
            break;
        }
      };
      
      const handleCheckout = (room) => {
        const totalCharges = getRoomTotalCharges(room.number);
        if (totalCharges > 0) {
            toast({
                title: "Cuenta Pendiente",
                description: `La habitación #${room.number} tiene un saldo de $${totalCharges.toFixed(2)}. Debe saldar la cuenta antes del check-out.`,
                variant: "destructive",
            });
            return;
        }
        const updatedRooms = rooms.map(r => r.id === room.id ? { ...r, status: 'cleaning' } : r);
        saveData('pms_rooms', updatedRooms);
        toast({ title: `Check-out Habitación ${room.number}`, description: "La habitación ahora está en estado de limpieza." });
      };
      
      const handleFinishCleaning = (room) => {
        const updatedRooms = rooms.map(r => r.id === room.id ? { ...r, status: 'available' } : r);
        saveData('pms_rooms', updatedRooms);
        toast({ title: `Habitación ${room.number} Disponible`, description: "El estado de la habitación se ha actualizado a 'Disponible'." });
      };
    
      const handleSaveRoom = (roomData) => {
        if (editingRoom) {
          const updatedRooms = rooms.map(r => r.id === editingRoom.id ? { ...roomData, id: r.id } : r);
          saveData('pms_rooms', updatedRooms);
          toast({ title: "Habitación actualizada" });
        } else {
          const newRoom = { ...roomData, id: Date.now() };
          saveData('pms_rooms', [...rooms, newRoom]);
          toast({ title: "Habitación creada" });
        }
        setShowRoomModal(false);
      };
      
      const handleProcessCheckin = (reservationData, clientData, paymentData) => {
        const newReservation = { ...reservationData, id: Date.now(), roomNumber: roomToInteract.number, status: 'active', guestName: clientData.fullName, email: clientData.email, phone: clientData.phone };
        saveData('pms_reservations', [...reservations, newReservation]);
        
        const updatedRooms = rooms.map(r => r.id === roomToInteract.id ? { ...r, status: 'occupied', price: reservationData.pricePerNight } : r);
        saveData('pms_rooms', updatedRooms);
    
        let guests = JSON.parse(localStorage.getItem('pms_guests') || '[]');
        const existingGuest = guests.find(g => g.idNumber === clientData.idNumber);
        if (!existingGuest) {
          guests.push({ ...clientData, id: Date.now() });
          saveData('pms_guests', guests);
        }
    
        let allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
        
        if (paymentData.amount > 0) {
            allTransactions.push({
                id: `checkinpay_${Date.now()}`,
                type: 'Room Payment',
                description: `Pago Check-in Hab. #${roomToInteract.number}`,
                amount: paymentData.amount,
                method: paymentData.method,
                date: new Date().toISOString(),
                user: JSON.parse(localStorage.getItem('pms_user'))?.username || 'Admin'
            });
        }
    
        if (reservationData.commission > 0) {
            allTransactions.push({
                id: `comm_${Date.now()}`,
                type: 'commission',
                description: `Comisión: ${reservationData.commissionerName} (Hab. ${roomToInteract.number})`,
                amount: reservationData.commission,
                date: new Date().toISOString(),
                user: JSON.parse(localStorage.getItem('pms_user'))?.username || 'Admin'
            });
        }
        
        saveData('pms_transactions', allTransactions);
    
        setShowCheckinModal(false);
        toast({ title: "Check-in Exitoso", description: `El cliente ${clientData.fullName} ha sido registrado en la habitación ${roomToInteract.number}.` });
      };
    
      const handleAddExtraCharge = (chargeData) => {
          const newCharge = {
              id: Date.now(),
              roomId: roomToInteract.number,
              ...chargeData,
              dateTime: new Date().toISOString(),
              status: 'pending'
          };
          saveData('pms_room_charges', [...roomCharges, newCharge]);
          setShowExtraChargeModal(false);
          toast({ title: "Cargo Extra Agregado", description: `Se agregó un cargo de $${chargeData.total.toFixed(2)} a la habitación #${roomToInteract.number}`});
      };
    
      const handleSettleBill = (payment) => {
        const chargesToSettle = roomCharges.filter(c => c.roomId.toString() === roomToInteract.number.toString() && c.status === 'pending');
        const updatedCharges = roomCharges.map(c => 
            chargesToSettle.some(cs => cs.id === c.id) ? { ...c, status: 'paid', paymentMethod: payment.method } : c
        );
        saveData('pms_room_charges', updatedCharges);
        
        let allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
        allTransactions.push({
            id: `roomchargepay_${Date.now()}`,
            type: 'Room Charge Payment',
            description: `Pago Cargos Hab. #${roomToInteract.number}`,
            amount: payment.amount,
            method: payment.method,
            date: new Date().toISOString(),
            user: JSON.parse(localStorage.getItem('pms_user'))?.username || 'Admin'
        });
        saveData('pms_transactions', allTransactions);
    
        setShowSettleBillModal(false);
        toast({title: "Cuenta Saldada", description: `Se registró un pago de $${payment.amount.toFixed(2)} para la habitación #${roomToInteract.number}`});
      };
    
      const getStatusColor = (status) => ({
        'available': 'bg-green-100 text-green-800', 'occupied': 'bg-blue-100 text-blue-800',
        'maintenance': 'bg-red-100 text-red-800', 'cleaning': 'bg-yellow-100 text-yellow-800'
      }[status] || 'bg-gray-100 text-gray-800');
    
      const getStatusLabel = (status) => ({
        'available': 'Disponible', 'occupied': 'Ocupada',
        'maintenance': 'Mantenimiento', 'cleaning': 'Limpieza'
      }[status] || status);
    
      const filteredRooms = rooms.filter(room => {
        const matchesSearch = room.number.toLowerCase().includes(searchTerm.toLowerCase()) || room.type.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === 'all' || room.status === filterStatus;
        return matchesSearch && matchesFilter;
      });
    
      const getRoomTotalCharges = (roomNumber) => {
        return roomCharges.filter(c => c.roomId.toString() === roomNumber.toString() && c.status === 'pending').reduce((sum, charge) => sum + charge.total, 0);
      };
    
      const roomsByFloor = filteredRooms.reduce((acc, room) => {
        const floor = room.floor || 'N/A';
        if (!acc[floor]) {
          acc[floor] = [];
        }
        acc[floor].push(room);
        return acc;
      }, {});
    
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Gestión de Habitaciones</h2>
              <p className="text-gray-600 mt-1">Administra el inventario de habitaciones del hotel</p>
            </div>
            <Button onClick={() => handleAction('addRoom')} className="btn-primary flex items-center space-x-2"><Plus className="w-4 h-4" /><span>Nueva Habitación</span></Button>
          </div>
    
          <div className="card">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 mb-6">
              <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" placeholder="Buscar por número o tipo..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10" /></div>
              <div className="flex items-center space-x-4">
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field"><option value="all">Todos</option><option value="available">Disponible</option><option value="occupied">Ocupada</option><option value="maintenance">Mantenimiento</option><option value="cleaning">Limpieza</option></select>
              </div>
            </div>
    
            <div className="space-y-8">
              {Object.keys(roomsByFloor).sort().map(floor => (
                <div key={floor}>
                  <div className="flex items-center gap-3 mb-4">
                    <Building className="w-6 h-6 text-gray-500" />
                    <h3 className="text-2xl font-bold text-gray-800">Piso {floor}</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {roomsByFloor[floor].map((room) => {
                      const totalCharges = getRoomTotalCharges(room.number);
                      return (
                      <motion.div key={room.id} whileHover={{ y: -4 }} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-lg transition-all flex flex-col">
                        <div className="flex items-start justify-between mb-4"><h3 className="text-2xl font-bold text-gray-900">#{room.number}</h3><span className={`badge ${getStatusColor(room.status)}`}>{getStatusLabel(room.status)}</span></div>
                        <div className="space-y-3 mb-4 flex-grow">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-2 text-gray-600"><Bed className="w-4 h-4" /><span>{room.type}</span></div>
                            <div className="flex items-center space-x-2 text-gray-600"><Users className="w-4 h-4" /><span>{room.capacity} pers.</span></div>
                          </div>
                          {totalCharges > 0 && (
                            <div className="flex items-center justify-between bg-red-50 p-2 rounded-lg">
                                <div className="flex items-center space-x-2 text-red-600 font-bold"><Receipt className="w-4 h-4" /><span>Saldo Pendiente:</span></div>
                                <span className="text-lg font-bold text-red-600">${totalCharges.toFixed(2)}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center flex-wrap gap-2 pt-4 border-t border-gray-100 mt-auto">
                          {room.status === 'available' && <Button onClick={() => handleAction('checkin', room)} className="btn-primary flex-1"><LogIn className="w-4 h-4 mr-2" />Vender / Check-in</Button>}
                          {room.status === 'occupied' && 
                            <>
                              <Button onClick={() => handleAction('settleBill', room)} className="btn-success flex-1" disabled={totalCharges === 0}><Coins className="w-4 h-4 mr-2" />Cobrar</Button>
                              <Button onClick={() => handleAction('addExtraCharge', room)} variant="outline" className="p-2"><FilePlus className="w-4 h-4"/></Button>
                              <Button onClick={() => handleAction('printCharges', room)} variant="outline" className="p-2"><Printer className="w-4 h-4"/></Button>
                              <Button onClick={() => handleAction('checkout', room)} variant="outline" className="p-2"><LogOut className="w-4 h-4 text-red-600"/></Button>
                            </>
                          }
                          {room.status === 'cleaning' && <Button onClick={() => handleAction('finishCleaning', room)} className="btn-success flex-1"><Sparkles className="w-4 h-4 mr-2" />Marcar Disponible</Button>}
                          {(room.status !== 'available' && room.status !== 'occupied') && <Button onClick={() => handleAction('editRoom', room)} variant="outline"><Edit className="w-4 h-4 mr-2" />Editar</Button>}
                        </div>
                      </motion.div>
                    )})}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <AnimatePresence>
            {showRoomModal && <RoomModal room={editingRoom} onClose={() => setShowRoomModal(false)} onSave={handleSaveRoom} />}
            {showCheckinModal && <CheckinModal room={roomToInteract} onClose={() => setShowCheckinModal(false)} onSave={handleProcessCheckin} />}
            {showPrintModal && <PrintChargesModal room={roomToInteract} allCharges={roomCharges} onClose={() => setShowPrintModal(false)} />}
            {showExtraChargeModal && <AddExtraChargeModal room={roomToInteract} onClose={() => setShowExtraChargeModal(false)} onSave={handleAddExtraCharge}/>}
            {showSettleBillModal && <SettleBillModal room={roomToInteract} totalAmount={getRoomTotalCharges(roomToInteract?.number)} onClose={() => setShowSettleBillModal(false)} onSave={handleSettleBill}/>}
          </AnimatePresence>
        </div>
      );
    };
    
    export default Rooms;
