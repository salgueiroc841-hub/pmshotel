
import React, { useState, useEffect } from 'react';
    import { X, User, Mail, Phone, Calendar, Hash, MapPin, Search, DollarSign, Percent, Moon } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    
    const CheckinModal = ({ room, reservation, onClose, onSave }) => {
      const [guests, setGuests] = useState([]);
      const [searchId, setSearchId] = useState('');
      const [clientData, setClientData] = useState({ fullName: '', idNumber: '', phone: '', email: '', cityOfOrigin: '' });
      const [reservationData, setReservationData] = useState({ 
        checkIn: new Date().toISOString().split('T')[0], 
        checkOut: '', 
        pricePerNight: room.price, 
        totalAmount: room.price,
        nights: 1,
        commission: 0,
        commissionerName: ''
      });
      const [paymentData, setPaymentData] = useState({
        amount: room.price,
        method: 'Efectivo'
      });
      const [paymentMethods, setPaymentMethods] = useState(['Efectivo', 'Tarjeta']);
    
      useEffect(() => {
        const storedGuests = JSON.parse(localStorage.getItem('pms_guests') || '[]');
        setGuests(storedGuests);
        const storedMethods = JSON.parse(localStorage.getItem('pms_payment_methods') || '[]');
        setPaymentMethods(storedMethods);

        if (reservation) {
            setClientData({ fullName: reservation.guestName, email: reservation.email, phone: reservation.phone, idNumber: '', cityOfOrigin: '' });
            setReservationData(prev => {
                const newData = { ...prev, checkIn: reservation.checkIn, checkOut: reservation.checkOut, totalAmount: reservation.totalAmount };
                const { nights } = calculateStay(newData);
                newData.nights = nights;
                return newData;
            });
            setPaymentData({ amount: reservation.balance, method: 'Efectivo'});
        }
      }, [reservation, room]);
    
      const handleSearchGuest = () => {
        const foundGuest = guests.find(g => g.idNumber === searchId);
        if (foundGuest) setClientData(foundGuest);
        else setClientData({ fullName: '', idNumber: searchId, phone: '', email: '', cityOfOrigin: '' });
      };
    
      const calculateStay = (data) => {
        const checkInDate = new Date(data.checkIn);
        const checkOutDate = new Date(data.checkOut);
        let nights = 1; let total = data.pricePerNight;
        if (checkInDate && checkOutDate && checkOutDate > checkInDate) {
          nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
          total = nights * data.pricePerNight;
        }
        return { nights, total };
      };
    
      const handleReservationDataChange = (e) => {
        const { name, value } = e.target;
        const isNumericField = name === 'commission';
        
        setReservationData(prev => {
          const newFormData = { ...prev, [name]: isNumericField ? (value === '' ? '' : parseFloat(value) || 0) : value };
          const { nights, total } = calculateStay(newFormData);
          newFormData.nights = nights;
          newFormData.totalAmount = total;
          if (!reservation) setPaymentData(p => ({...p, amount: total}));
          return newFormData;
        });
      };
    
      const handlePriceChange = (e) => {
          const newPrice = parseFloat(e.target.value) || 0;
          setReservationData(prev => {
              const newFormData = { ...prev, pricePerNight: newPrice };
              const { nights, total } = calculateStay(newFormData);
              newFormData.nights = nights;
              newFormData.totalAmount = total;
              if (!reservation) setPaymentData(p => ({...p, amount: total}));
              return newFormData;
          });
      };
      
      const handleSubmit = (e) => { e.preventDefault(); onSave(reservationData, clientData, paymentData); };
    
      return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[95vh] flex flex-col">
            <div className="p-6 border-b flex justify-between items-center"><h3 className="text-xl font-bold">Venta / Check-in en Hab. #{room.number}</h3><Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button></div>
            <form onSubmit={handleSubmit} className="overflow-y-auto">
              <div className="p-6 space-y-6">
                {!reservation && <><h4 className="font-semibold text-gray-800">Buscar Cliente Existente</h4><div className="flex gap-2"><input type="text" placeholder="Número de Cédula" value={searchId} onChange={e => setSearchId(e.target.value)} className="input-field" /><Button type="button" onClick={handleSearchGuest}><Search className="w-4 h-4 mr-2"/>Buscar</Button></div></>}
                
                <h4 className="font-semibold text-gray-800 pt-4 border-t">Datos del Cliente</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="label-form">Nombre y Apellidos</label><div className="relative"><User className="icon-input"/><input type="text" value={clientData.fullName} onChange={e => setClientData({...clientData, fullName: e.target.value})} className="input-field pl-10" required /></div></div>
                  <div><label className="label-form">Número de Cédula</label><div className="relative"><Hash className="icon-input"/><input type="text" value={clientData.idNumber} onChange={e => setClientData({...clientData, idNumber: e.target.value})} className="input-field pl-10" required /></div></div>
                  <div><label className="label-form">Teléfono</label><div className="relative"><Phone className="icon-input"/><input type="tel" value={clientData.phone} onChange={e => setClientData({...clientData, phone: e.target.value})} className="input-field pl-10" /></div></div>
                  <div><label className="label-form">Correo Electrónico</label><div className="relative"><Mail className="icon-input"/><input type="email" value={clientData.email} onChange={e => setClientData({...clientData, email: e.target.value})} className="input-field pl-10" /></div></div>
                  <div className="md:col-span-2"><label className="label-form">Ciudad de Procedencia</label><div className="relative"><MapPin className="icon-input"/><input type="text" value={clientData.cityOfOrigin} onChange={e => setClientData({...clientData, cityOfOrigin: e.target.value})} className="input-field pl-10" /></div></div>
                </div>
    
                <h4 className="font-semibold text-gray-800 pt-4 border-t">Datos de la Estancia</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="label-form">Check-in</label><div className="relative"><Calendar className="icon-input"/><input type="date" name="checkIn" value={reservationData.checkIn} onChange={handleReservationDataChange} className="input-field pl-10" required /></div></div>
                  <div><label className="label-form">Check-out</label><div className="relative"><Calendar className="icon-input"/><input type="date" name="checkOut" value={reservationData.checkOut} onChange={handleReservationDataChange} className="input-field pl-10" required /></div></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="label-form">Tarifa por Noche</label><div className="relative"><DollarSign className="icon-input"/><input type="number" step="0.01" value={reservationData.pricePerNight} onChange={handlePriceChange} className="input-field pl-10" required /></div></div>
                    <div><label className="label-form">Noches</label><div className="relative"><Moon className="icon-input"/><input type="text" value={reservationData.nights} className="input-field pl-10 bg-gray-100" readOnly /></div></div>
                </div>

                {!reservation && <><h4 className="font-semibold text-gray-800 pt-4 border-t">Comisión (Opcional)</h4><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div><label className="label-form">Nombre del Comisionista</label><div className="relative"><User className="icon-input"/><input type="text" name="commissionerName" value={reservationData.commissionerName} onChange={handleReservationDataChange} className="input-field pl-10" /></div></div><div><label className="label-form">Monto Comisión ($)</label><div className="relative"><Percent className="icon-input"/><input type="number" step="0.01" name="commission" value={reservationData.commission} onChange={handleReservationDataChange} className="input-field pl-10" /></div></div></div></>}

                <h4 className="font-semibold text-gray-800 pt-4 border-t">Pago de la Estancia</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="label-form">Monto a Pagar</label><div className="relative"><DollarSign className="icon-input"/><input type="number" step="0.01" value={paymentData.amount} onChange={e => setPaymentData({...paymentData, amount: parseFloat(e.target.value) || 0})} className="input-field pl-10" required /></div></div>
                    <div><label className="label-form">Método de Pago</label><select value={paymentData.method} onChange={e => setPaymentData({...paymentData, method: e.target.value})} className="input-field">{paymentMethods.map(m => <option key={m}>{m}</option>)}</select></div>
                </div>
              </div>
              <div className="p-6 bg-gray-50 rounded-b-xl sticky bottom-0 flex justify-between items-center">
                <div><span className="text-lg font-medium text-gray-800">Total Estancia:</span><span className="text-2xl font-bold text-[#0057B7] ml-2">${reservationData.totalAmount.toFixed(2)}</span>{reservation && <span className="text-lg font-medium text-red-600 ml-4"> Saldo: ${reservation.balance.toFixed(2)}</span>}</div>
                <div className="flex gap-3"><Button type="button" variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" className="btn-primary">Confirmar Check-in</Button></div>
              </div>
            </form>
          </div>
        </div>
      );
    };
    
    export default CheckinModal;
  