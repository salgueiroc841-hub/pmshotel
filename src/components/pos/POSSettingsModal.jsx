
import React, { useState } from 'react';
    import { motion } from 'framer-motion';
    import { X, Save, Plus, Trash2, DollarSign, CreditCard } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    
    const POSSettingsModal = ({ onClose, products, setProducts, paymentMethods, setPaymentMethods }) => {
        const [localProducts, setLocalProducts] = useState(products);
        const [localMethods, setLocalMethods] = useState(paymentMethods);
        const [newMethod, setNewMethod] = useState('');
    
        const handleProductChange = (id, field, value) => {
            setLocalProducts(localProducts.map(p => p.id === id ? { ...p, [field]: value } : p));
        };
    
        const handleAddMethod = () => {
            if (newMethod && !localMethods.includes(newMethod)) {
                setLocalMethods([...localMethods, newMethod]);
                setNewMethod('');
            }
        };
    
        const handleRemoveMethod = (methodToRemove) => {
            setLocalMethods(localMethods.filter(m => m !== methodToRemove));
        };
    
        const handleSaveChanges = () => {
            setProducts(localProducts);
            localStorage.setItem('pms_pos_products', JSON.stringify(localProducts));
            
            setPaymentMethods(localMethods);
            localStorage.setItem('pms_pos_payment_methods', JSON.stringify(localMethods));
    
            toast({ title: "Configuración Guardada", description: "Los cambios en el POS han sido guardados." });
            onClose();
        };
    
        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col"
                >
                    <div className="p-6 border-b flex justify-between items-center">
                        <h3 className="text-xl font-bold">Configuración del Punto de Venta</h3>
                        <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
                    </div>
                    <div className="p-6 flex-grow overflow-y-auto space-y-8">
                        <div>
                            <h4 className="text-lg font-semibold mb-4">Precios de Productos</h4>
                            <div className="space-y-2">
                                {localProducts.map(product => (
                                    <div key={product.id} className="flex items-center gap-4 p-2 bg-gray-50 rounded-lg">
                                        <span className="flex-1 font-medium">{product.name}</span>
                                        <div className="relative">
                                            <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                            <input
                                                type="number"
                                                value={product.price}
                                                onChange={(e) => handleProductChange(product.id, 'price', parseFloat(e.target.value) || 0)}
                                                className="input-field pl-8 w-32"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-lg font-semibold mb-4">Métodos de Pago</h4>
                            <div className="space-y-2 mb-4">
                                {localMethods.map(method => (
                                    <div key={method} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                        <span className="font-medium">{method}</span>
                                        <Button variant="ghost" size="icon" onClick={() => handleRemoveMethod(method)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newMethod}
                                    onChange={(e) => setNewMethod(e.target.value)}
                                    placeholder="Nuevo método de pago"
                                    className="input-field"
                                />
                                <Button onClick={handleAddMethod}><Plus className="w-4 h-4 mr-2" />Agregar</Button>
                            </div>
                        </div>
                    </div>
                    <div className="p-6 bg-gray-50 flex justify-end gap-3">
                        <Button variant="outline" onClick={onClose}>Cancelar</Button>
                        <Button onClick={handleSaveChanges} className="btn-primary"><Save className="w-4 h-4 mr-2" />Guardar Cambios</Button>
                    </div>
                </motion.div>
            </div>
        );
    };
    
    export default POSSettingsModal;
