
import React from 'react';
    import { X, Printer } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';

    const PrintChargesModal = ({ room, allCharges, onClose }) => {
      if (!room) return null;

      const chargesForRoom = allCharges.filter(
        charge => charge.room_id.toString() === room.number.toString() && charge.status === 'pending'
      );
      
      const total = chargesForRoom.reduce((sum, charge) => sum + charge.total, 0);

      const handlePrint = () => {
        const printContents = document.getElementById("printable-area").innerHTML;
        const originalContents = document.body.innerHTML;
        document.body.innerHTML = `<div id="printable-area">${printContents}</div>`;
        window.print();
        document.body.innerHTML = originalContents;
        window.location.reload();
      };

      return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 print-hidden">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-xl font-bold">Desglose de Cargos - Hab. #{room.number}</h3>
              <Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button>
            </div>
            <div id="printable-area" className="p-6 overflow-y-auto">
                <h4 className="text-lg font-bold mb-1">Hotel Paradise</h4>
                <p className="text-sm text-gray-600 mb-4">Estado de Cuenta - Habitación {room.number}</p>
                
                <div className="space-y-3 mb-4">
                    {chargesForRoom.length > 0 ? (
                        chargesForRoom.map(charge => (
                            <div key={charge.id} className="flex justify-between items-center border-b pb-2">
                                <div>
                                    <p className="font-medium">{charge.description}</p>
                                    <p className="text-xs text-gray-500">{new Date(charge.date_time).toLocaleString()}</p>
                                </div>
                                <p className="font-bold">${charge.total.toFixed(2)}</p>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-gray-500 py-8">No hay cargos pendientes para esta habitación.</p>
                    )}
                </div>

                {chargesForRoom.length > 0 && (
                    <div className="flex justify-end mt-6">
                        <div className="text-right">
                            <p className="text-sm font-medium text-gray-600">Total Pendiente</p>
                            <p className="text-2xl font-bold text-[#D32F2F]">${total.toFixed(2)}</p>
                        </div>
                    </div>
                )}
            </div>
            <div className="p-6 bg-gray-50 rounded-b-xl flex justify-end space-x-3 mt-auto">
              <Button variant="outline" onClick={onClose}>Cerrar</Button>
              <Button onClick={handlePrint} className="btn-primary flex items-center space-x-2" disabled={chargesForRoom.length === 0}>
                <Printer className="w-4 h-4" />
                <span>Imprimir</span>
              </Button>
            </div>
          </div>
        </div>
      );
    };

    export default PrintChargesModal;
