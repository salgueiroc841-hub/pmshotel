
        import React, { useState, useEffect } from 'react';
import { X, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import { toast } from '../ui/use-toast';

const ChargeToRoomModal = ({ onClose, onConfirm }) => {
  const [rooms, setRooms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);

  useEffect(() => {
    const fetchOccupiedRooms = async () => {
        const { data, error } = await supabase
            .from('rooms')
            .select('*')
            .eq('status', 'occupied');
        if (error) {
            toast({ title: 'Error', description: 'No se pudieron cargar las habitaciones ocupadas.', variant: 'destructive'});
        } else {
            setRooms(data);
        }
    };
    fetchOccupiedRooms();
  }, []);

  const filteredRooms = rooms.filter(room =>
    room.number.includes(searchTerm)
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        <div className="p-6 border-b flex justify-between items-center">
          <h3 className="text-xl font-bold">Cargar a Habitación</h3>
          <Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button>
        </div>
        <div className="p-6">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar habitación ocupada..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="max-h-60 overflow-y-auto space-y-2">
            {filteredRooms.map(room => (
              <button
                key={room.id}
                onClick={() => setSelectedRoom(room.number)}
                className={`w-full text-left p-4 rounded-lg border transition-all ${
                  selectedRoom === room.number
                    ? 'bg-[#0057B7] text-white border-[#0057B7]'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                Habitación #{room.number}
              </button>
            ))}
             {filteredRooms.length === 0 && (
                <p className="text-center text-gray-500 py-4">No hay habitaciones ocupadas que coincidan.</p>
            )}
          </div>
        </div>
        <div className="p-6 bg-gray-50 rounded-b-xl flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button
            onClick={() => onConfirm(selectedRoom)}
            disabled={!selectedRoom}
            className="btn-primary"
          >
            Confirmar Cargo
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChargeToRoomModal;
      