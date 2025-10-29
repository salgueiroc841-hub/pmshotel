
import React, { useState, useEffect } from 'react';
    import { X, Coins } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    
    const SettleBillModal = ({ room, totalAmount, onClose, onSave }) => {
        const [paymentMethod, setPaymentMethod] = useState('Efectivo');
        const [paymentMethods, setPaymentMethods] = useState(['Efectivo', 'Tarjeta', 'Consignación']);

        useEffect(() => {
          const storedMethods = JSON.parse(localStorage.getItem('pms_payment_methods') || '[]');
          const allMethods = ['Efectivo', 'Tarjeta', 'Consignación', ...storedMethods.filter(m => !['Efectivo', 'Tarjeta', 'Consignación'].includes(m))];
          setPaymentMethods(Array.from(new Set(allMethods)));
        }, []);

        const handleSubmit = () => {
            onSave({ amount: totalAmount, method: paymentMethod });
        };
    
        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                    <div className="p-6 border-b flex justify-between items-center">
                        <h3 className="text-xl font-bold">Saldar Cuenta Hab. #{room.number}</h3>
                        <Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button>
                    </div>
                    <div className="p-6 space-y-6">
                        <div>
                            <p className="text-sm text-gray-600">Total a Pagar</p>
                            <p className="text-4xl font-bold text-[#D32F2F]">${totalAmount.toFixed(2)}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Método de Pago</label>
                            <div className="grid grid-cols-3 gap-2">
                               {paymentMethods.map(method => (
                                <Button 
                                    key={method} 
                                    onClick={() => setPaymentMethod(method)} 
                                    variant={paymentMethod === method ? 'default' : 'outline'} 
                                    className="h-16 text-md"
                                >
                                    {method}
                                </Button>
                               ))}
                            </div>
                        </div>
                    </div>
                    <div className="p-6 bg-gray-50 rounded-b-xl flex justify-end gap-3">
                        <Button variant="outline" onClick={onClose}>Cancelar</Button>
                        <Button onClick={handleSubmit} className="btn-success flex items-center gap-2"><Coins className="w-5"/>Confirmar Pago</Button>
                    </div>
                </div>
            </div>
        );
    };
    
    export default SettleBillModal;
