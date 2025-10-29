import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, User, Mail, Phone, MapPin, X, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

const GuestFormModal = ({ guest, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        fullName: '',
        idNumber: '',
        phone: '',
        email: '',
        cityOfOrigin: ''
    });

    useEffect(() => {
        if (guest) {
            setFormData(guest);
        }
    }, [guest]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="bg-white rounded-xl max-w-2xl w-full">
                <div className="p-6 border-b flex justify-between items-center"><h3 className="text-xl font-bold">{guest ? 'Editar Huésped' : 'Nuevo Huésped'}</h3><Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button></div>
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Nombre y Apellidos</label>
                          <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/><input type="text" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="input-field pl-10" required /></div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Número de Cédula</label>
                          <div className="relative"><Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/><input type="text" value={formData.idNumber} onChange={e => setFormData({...formData, idNumber: e.target.value})} className="input-field pl-10" required /></div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono</label>
                          <div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/><input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="input-field pl-10" /></div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Correo Electrónico</label>
                          <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/><input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="input-field pl-10" /></div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Ciudad de Procedencia</label>
                          <div className="relative"><MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/><input type="text" value={formData.cityOfOrigin} onChange={e => setFormData({...formData, cityOfOrigin: e.target.value})} className="input-field pl-10" /></div>
                        </div>
                    </div>
                    <div className="pt-6 border-t flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                        <Button type="submit" className="btn-primary">Guardar Huésped</Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};


const Guests = () => {
  const [guests, setGuests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);

  const loadGuests = () => {
    const storedGuests = localStorage.getItem('pms_guests');
    if (storedGuests) {
      setGuests(JSON.parse(storedGuests));
    } else {
      const initialGuests = [
        { id: 1, fullName: 'Juan Pérez', idNumber: '12345678', phone: '123-456-7890', email: 'juan@email.com', cityOfOrigin: 'Bogotá' },
        { id: 2, fullName: 'María García', idNumber: '87654321', phone: '987-654-3210', email: 'maria@email.com', cityOfOrigin: 'Medellín' },
      ];
      setGuests(initialGuests);
      localStorage.setItem('pms_guests', JSON.stringify(initialGuests));
    }
  };

  useEffect(() => {
    loadGuests();
    window.addEventListener('storage', loadGuests);
    return () => window.removeEventListener('storage', loadGuests);
  }, []);

  const handleOpenModal = (guest = null) => {
    setEditingGuest(guest);
    setIsModalOpen(true);
  };

  const handleSaveGuest = (guestData) => {
    let updatedGuests;
    if (editingGuest) {
      updatedGuests = guests.map(g => g.id === editingGuest.id ? { ...g, ...guestData } : g);
      toast({ title: "Huésped Actualizado", description: "La información del huésped ha sido actualizada." });
    } else {
      updatedGuests = [...guests, { ...guestData, id: Date.now() }];
      toast({ title: "Huésped Creado", description: "El nuevo huésped ha sido agregado a la base de datos." });
    }
    setGuests(updatedGuests);
    localStorage.setItem('pms_guests', JSON.stringify(updatedGuests));
    setIsModalOpen(false);
    setEditingGuest(null);
  };

  const filteredGuests = guests.filter(guest =>
    (guest.fullName && guest.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (guest.email && guest.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (guest.idNumber && guest.idNumber.includes(searchTerm))
  );

  return (
    <>
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-3xl font-bold text-gray-900">Base de Datos de Huéspedes</h2><p className="text-gray-600 mt-1">Gestiona la información y el historial de tus clientes</p></div>
        <Button onClick={() => handleOpenModal()} className="btn-primary flex items-center space-x-2"><Plus className="w-4 h-4" /><span>Nuevo Huésped</span></Button>
      </div>

      <div className="card">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder="Buscar por nombre, email o cédula..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-700">Nombre</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Cédula</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Teléfono</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Email</th>
                <th className="text-center py-3 px-4 font-medium text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredGuests.map((guest) => (
                <motion.tr key={guest.id} whileHover={{ backgroundColor: '#F9FAFB' }} className="border-b border-gray-100">
                  <td className="py-4 px-4 font-medium text-gray-900">{guest.fullName}</td>
                  <td className="py-4 px-4 text-gray-700">{guest.idNumber}</td>
                  <td className="py-4 px-4 text-gray-700">{guest.phone}</td>
                  <td className="py-4 px-4 text-gray-700">{guest.email}</td>
                  <td className="py-4 px-4 text-center">
                    <Button onClick={() => handleOpenModal(guest)} variant="outline" size="sm">Editar</Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <AnimatePresence>
        {isModalOpen && <GuestFormModal guest={editingGuest} onClose={() => setIsModalOpen(false)} onSave={handleSaveGuest} />}
    </AnimatePresence>
    </>
  );
};

export default Guests;