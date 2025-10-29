
    import React, { useState, useEffect, useCallback } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Plus, ChevronLeft, ChevronRight, X, User, Mail, Phone, Calendar as CalendarIcon, DollarSign, Hash, Upload } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import { supabase } from '@/lib/customSupabaseClient';

    const NewReservationModal = ({ rooms, onClose, onSave }) => {
        const [step, setStep] = useState(1);
        const [reservationData, setReservationData] = useState({
            room_number: '', check_in: '', check_out: '',
            total_amount: 0, deposit: 0, balance: 0, deposit_method: 'Efectivo', depositConfirmationFile: null,
        });
        const [clientData, setClientData] = useState({ guestName: '', idNumber: '', email: '', phone: '' });
        const [availableRooms, setAvailableRooms] = useState(rooms);
        const [paymentMethods, setPaymentMethods] = useState(['Efectivo', 'Tarjeta']);

        useEffect(() => {
            const storedMethods = JSON.parse(localStorage.getItem('pms_payment_methods') || '[]');
            if(storedMethods.length > 0) setPaymentMethods(storedMethods);
        }, []);

        const fetchAvailableRooms = useCallback(async (checkIn, checkOut) => {
            if (!checkIn || !checkOut || new Date(checkOut) <= new Date(checkIn)) {
                setAvailableRooms(rooms);
                return;
            }
            
            const { data: conflictingReservations, error } = await supabase
                .from('reservations')
                .select('room_number')
                .or(`check_in.lte.${checkOut},check_out.gte.${checkIn}`) // Simplified logic to find overlaps
                .filter('check_in', 'lt', checkOut)
                .filter('check_out', 'gt', checkIn);

            if (error) {
                toast({ title: "Error de Disponibilidad", description: "No se pudo verificar la disponibilidad de habitaciones.", variant: "destructive" });
                console.error("Supabase error:", error);
                setAvailableRooms(rooms);
                return;
            }
            
            const conflictingRoomNumbers = conflictingReservations.map(r => r.room_number);
            setAvailableRooms(rooms.filter(r => !conflictingRoomNumbers.includes(r.number)));
        }, [rooms, toast]);

        const handleNext = () => setStep(step + 1);
        const handleBack = () => setStep(step - 1);

        const handleSave = () => {
            const newReservation = { ...reservationData, ...clientData, status: 'confirmed' };
            onSave(newReservation);
        };

        const calculateTotal = (data) => {
            const room = rooms.find(r => r.number === data.room_number);
            if (room && data.check_in && data.check_out) {
                const checkInDate = new Date(data.check_in);
                const checkOutDate = new Date(data.check_out);
                if (checkOutDate > checkInDate) {
                    const nights = (checkOutDate - checkInDate) / (1000 * 60 * 60 * 24);
                    return nights * (room.price || 0);
                }
            }
            return 0;
        };

        const handleReservationChange = (e) => {
            const { name, value, files } = e.target;
            const isNumeric = ['deposit'].includes(name);
            const val = isNumeric ? parseFloat(value) || 0 : value;

            setReservationData(prev => {
                const newData = { ...prev, [name]: files ? files[0] : val };
                if (name === 'check_in' || name === 'check_out') {
                    fetchAvailableRooms(newData.check_in, newData.check_out);
                }
                const totalAmount = calculateTotal(newData);
                const balance = totalAmount - (newData.deposit || 0);
                return {...newData, total_amount: totalAmount, balance };
            });
        };

        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-xl w-full">
                    <div className="p-6 border-b flex justify-between items-center"><h3 className="text-xl font-bold">Nueva Reserva</h3><Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button></div>
                    <div className="p-6">
                        {step === 1 && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="label-form">Check-in</label><input type="date" name="check_in" value={reservationData.check_in} onChange={handleReservationChange} className="input-field"/></div>
                                    <div><label className="label-form">Check-out</label><input type="date" name="check_out" value={reservationData.check_out} onChange={handleReservationChange} className="input-field"/></div>
                                </div>
                                <div><label className="label-form">Habitación</label><select name="room_number" value={reservationData.room_number} onChange={handleReservationChange} className="input-field"><option value="">Seleccione una habitación disponible</option>{availableRooms.map(r => <option key={r.id} value={r.number}>Hab. #{r.number} ({r.type})</option>)}</select></div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="label-form">Abono/Depósito</label><div className="relative"><DollarSign className="icon-input" /><input type="number" name="deposit" value={reservationData.deposit} onChange={handleReservationChange} className="input-field pl-10" /></div></div>
                                    <div><label className="label-form">Método de Abono</label><select name="deposit_method" value={reservationData.deposit_method} onChange={handleReservationChange} className="input-field">{paymentMethods.map(m => <option key={m}>{m}</option>)}</select></div>
                                </div>
                                <div><label className="label-form">Comprobante de Abono (Opcional)</label><div className="relative"><Upload className="icon-input"/><input type="file" name="depositConfirmationFile" onChange={handleReservationChange} className="input-field pl-10 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/></div></div>
                                <div className="text-right space-y-1">
                                    <p className="font-bold text-lg">Total: ${reservationData.total_amount.toFixed(2)}</p>
                                    <p className="font-bold text-red-600 text-lg">Saldo: ${reservationData.balance.toFixed(2)}</p>
                                </div>
                            </div>
                        )}
                        {step === 2 && (
                            <div className="space-y-4">
                                <div><label className="label-form">Nombre del Huésped</label><div className="relative"><User className="icon-input"/><input type="text" value={clientData.guestName} onChange={e => setClientData({...clientData, guestName: e.target.value})} className="input-field pl-10"/></div></div>
                                <div><label className="label-form">Cédula</label><div className="relative"><Hash className="icon-input"/><input type="text" value={clientData.idNumber} onChange={e => setClientData({...clientData, idNumber: e.target.value})} className="input-field pl-10"/></div></div>
                                <div><label className="label-form">Email</label><div className="relative"><Mail className="icon-input"/><input type="email" value={clientData.email} onChange={e => setClientData({...clientData, email: e.target.value})} className="input-field pl-10"/></div></div>
                                <div><label className="label-form">Teléfono</label><div className="relative"><Phone className="icon-input"/><input type="tel" value={clientData.phone} onChange={e => setClientData({...clientData, phone: e.target.value})} className="input-field pl-10"/></div></div>
                            </div>
                        )}
                    </div>
                    <div className="p-6 bg-gray-50 flex justify-between">
                        {step > 1 ? <Button variant="outline" onClick={handleBack}>Atrás</Button> : <div></div>}
                        {step < 2 ? <Button onClick={handleNext} className="btn-primary" disabled={!reservationData.room_number || !reservationData.check_in || !reservationData.check_out}>Siguiente</Button> : <Button onClick={handleSave} className="btn-primary">Guardar Reserva</Button>}
                    </div>
                </motion.div>
            </div>
        );
    };
    
    const Reservations = () => {
      const [reservations, setReservations] = useState([]);
      const [rooms, setRooms] = useState([]);
      const [startDate, setStartDate] = useState(new Date());
      const [selectedReservation, setSelectedReservation] = useState(null);
      const [showNewReservationModal, setShowNewReservationModal] = useState(false);
      const [numDays, setNumDays] = useState(30);
      const [loading, setLoading] = useState(true);
    
      const loadData = useCallback(async () => {
        setLoading(true);
        const { data: roomsData, error: roomsError } = await supabase.from('rooms').select('*').order('number');
        if (roomsError) toast({ title: "Error", description: "No se pudieron cargar las habitaciones.", variant: "destructive" });
        else setRooms(roomsData || []);

        const { data: reservationsData, error: reservationsError } = await supabase.from('reservations').select('*, guests(full_name, email, phone)');
        if (reservationsError) toast({ title: "Error", description: "No se pudieron cargar las reservas.", variant: "destructive" });
        else setReservations(reservationsData.map(r => ({...r, guestName: r.guests?.full_name || 'Sin Nombre', email: r.guests?.email, phone: r.guests?.phone })) || []);
        
        setLoading(false);
      }, []);
    
      useEffect(() => {
        loadData();
      }, [loadData]);
    
      const handleSaveReservation = async (newReservationData) => {
        const { guestName, idNumber, email, phone, depositConfirmationFile, ...resData } = newReservationData;
        
        let guestId;
        const { data: existingGuest, error: guestError } = await supabase.from('guests').select('id').eq('id_number', idNumber).maybeSingle();
        if (guestError) { toast({ title: "Error", description: `Error buscando huésped: ${guestError.message}`, variant: "destructive" }); return; }

        if (existingGuest) {
            guestId = existingGuest.id;
        } else {
            const { data: newGuest, error: newGuestError } = await supabase.from('guests').insert({ full_name: guestName, id_number: idNumber, email, phone }).select('id').single();
            if (newGuestError) { toast({ title: "Error", description: `No se pudo crear el nuevo huésped: ${newGuestError.message}`, variant: "destructive" }); return; }
            guestId = newGuest.id;
        }

        let confirmationUrl = null;
        if (depositConfirmationFile) {
            const filePath = `confirmations/${guestId}-${Date.now()}`;
            const { error: uploadError } = await supabase.storage.from('pms-files').upload(filePath, depositConfirmationFile);
            if (uploadError) { toast({ title: "Error de Subida", description: "No se pudo guardar el comprobante.", variant: "destructive" }); }
            else { const { data: urlData } = supabase.storage.from('pms-files').getPublicUrl(filePath); confirmationUrl = urlData.publicUrl; }
        }

        const { error: resError } = await supabase.from('reservations').insert({ ...resData, guest_id: guestId, deposit_confirmation_url: confirmationUrl });
        if (resError) { toast({ title: "Error", description: `No se pudo guardar la reserva: ${resError.message}`, variant: "destructive" }); return; }

        if(resData.deposit > 0) {
            const transaction = { id: `respay_${Date.now()}`, type: 'Reservation Deposit', description: `Abono Reserva Hab. #${resData.room_number} (${guestName})`, amount: resData.deposit, method: resData.deposit_method, date: new Date().toISOString(), user: 'Admin' };
            const allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
            localStorage.setItem('pms_transactions', JSON.stringify([...allTransactions, transaction]));
            window.dispatchEvent(new Event('storage'));
        }

        setShowNewReservationModal(false);
        toast({ title: "Reserva Creada", description: `La reserva para ${guestName} ha sido guardada.` });
        loadData();
      };
    
      const addDays = (date, days) => { const result = new Date(date); result.setDate(result.getDate() + days); return result; };
      const dates = Array.from({ length: numDays }, (_, i) => addDays(startDate, i));
    
      const getReservationForRoomAndDate = (roomNumber, date) => {
        return reservations.find(res => {
          if (String(res.room_number) !== String(roomNumber)) return false;
          const checkIn = new Date(res.check_in + 'T00:00:00');
          const checkOut = new Date(res.check_out + 'T00:00:00');
          const targetDate = new Date(date); targetDate.setHours(0, 0, 0, 0);
          return targetDate >= checkIn && targetDate < checkOut;
        });
      };
    
      const isStartOfReservation = (reservation, date) => {
        const checkIn = new Date(reservation.check_in + 'T00:00:00');
        const targetDate = new Date(date); targetDate.setHours(0, 0, 0, 0);
        return checkIn.getTime() === targetDate.getTime();
      };
    
      const getStatusColor = (status) => ({ 'confirmed': 'bg-blue-500 border-blue-700', 'active': 'bg-green-500 border-green-700', 'pending': 'bg-yellow-400 border-yellow-600', 'cancelled': 'bg-red-500 border-red-700' }[status] || 'bg-gray-500 border-gray-700');
      const dayWidth = 70;
    
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div><h2 className="text-3xl font-bold text-gray-900">Calendario de Reservas</h2><p className="text-gray-600 mt-1">Visualiza la ocupación de forma interactiva</p></div>
            <div className="flex items-center gap-2"><Button onClick={() => setStartDate(addDays(startDate, -7))} variant="outline" size="sm"><ChevronLeft className="w-4 h-4 mr-1"/>Semana Ant.</Button><Button onClick={() => setStartDate(addDays(startDate, 7))} variant="outline" size="sm">Semana Sig.<ChevronRight className="w-4 h-4 ml-1"/></Button><Button onClick={() => setShowNewReservationModal(true)} className="btn-primary"><Plus className="w-4 h-4 mr-2" />Nueva Reserva</Button></div>
          </div>
    
          <div className="card overflow-x-auto"><div className="relative" style={{ minWidth: `${rooms.length * 50}px` }}>
              <div className="sticky top-0 z-10 bg-white"><div className="grid" style={{ gridTemplateColumns: `150px repeat(${numDays}, ${dayWidth}px)` }}><div className="p-2 border-b border-r font-semibold text-sm sticky left-0 bg-white z-10">Habitación</div>{dates.map(date => (<div key={date.toISOString()} className="p-2 border-b text-center"><div className="text-xs text-gray-500">{date.toLocaleDateString('es-ES', { weekday: 'short' })}</div><div className="font-bold text-lg">{date.getDate()}</div></div>))}</div></div>
              <div className="grid" style={{ gridTemplateColumns: `150px repeat(${numDays}, ${dayWidth}px)` }}>
                {loading && <div className="col-span-full text-center p-8">Cargando calendario...</div>}
                {!loading && rooms.map(room => (<React.Fragment key={room.id}><div className="p-2 border-b border-r font-semibold text-sm sticky left-0 bg-white z-10 flex items-center">#{room.number}</div>{dates.map((date, dateIndex) => {
                      const reservation = getReservationForRoomAndDate(room.number, date);
                      const isStart = reservation && isStartOfReservation(reservation, date);
                      if (isStart) { const duration = Math.max(1, (new Date(reservation.check_out) - new Date(reservation.check_in)) / (1000 * 60 * 60 * 24)); return (<div key={date.toISOString()} className="p-1 border-b relative" style={{ gridColumn: `${dateIndex + 2} / span ${duration}` }}><motion.div onClick={() => setSelectedReservation(reservation)} whileHover={{ scale: 1.02, zIndex: 20 }} className={`h-full rounded-lg p-2 text-white text-xs cursor-pointer flex flex-col justify-center overflow-hidden border ${getStatusColor(reservation.status)}`}><p className="whitespace-nowrap font-semibold">{reservation.guestName}</p><p className="whitespace-nowrap text-gray-200">Saldo: ${(reservation.balance || 0).toFixed(2)}</p></motion.div></div>); }
                      if (reservation) return null;
                      return <div key={date.toISOString()} className="border-b border-r"></div>;
                    })}</React.Fragment>))}</div>
            </div></div>
          
          <AnimatePresence>{selectedReservation && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={() => setSelectedReservation(null)}><motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={(e) => e.stopPropagation()} className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
                  <div className="p-6 border-b flex items-start justify-between"><h3 className="text-xl font-bold text-gray-900">Detalles de la Reserva</h3><button onClick={() => setSelectedReservation(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5"/></button></div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-center space-x-3"><User className="w-5 h-5 text-gray-500" /><span className="font-medium">{selectedReservation.guestName}</span></div>
                    <div className="flex items-center space-x-3"><Mail className="w-5 h-5 text-gray-500" /><span className="text-gray-700">{selectedReservation.email}</span></div>
                    <div className="flex items-center space-x-3"><Phone className="w-5 h-5 text-gray-500" /><span className="text-gray-700">{selectedReservation.phone}</span></div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t"><div className="flex items-center space-x-3"><CalendarIcon className="w-5 h-5 text-gray-500" /><div><p className="text-xs text-gray-500">Check-in</p><p className="font-medium">{selectedReservation.check_in}</p></div></div><div className="flex items-center space-x-3"><CalendarIcon className="w-5 h-5 text-gray-500" /><div><p className="text-xs text-gray-500">Check-out</p><p className="font-medium">{selectedReservation.check_out}</p></div></div></div>
                    <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                      <div><p className="text-xs text-gray-500">Total</p><p className="font-bold text-lg">${(selectedReservation.total_amount || 0).toFixed(2)}</p></div>
                      <div><p className="text-xs text-gray-500">Abono</p><p className="font-bold text-lg text-green-600">${(selectedReservation.deposit || 0).toFixed(2)}</p></div>
                      <div><p className="text-xs text-gray-500">Saldo</p><p className="font-bold text-lg text-red-600">${(selectedReservation.balance || 0).toFixed(2)}</p></div>
                    </div>
                  </div>
                  <div className="p-6 bg-gray-50 rounded-b-xl"><Button className="w-full btn-primary">Gestionar Reserva</Button></div>
                </motion.div></motion.div>)}
            {showNewReservationModal && <NewReservationModal rooms={rooms} onClose={() => setShowNewReservationModal(false)} onSave={handleSaveReservation} />}
          </AnimatePresence>
        </div>
      );
    };
    
    export default Reservations;
  