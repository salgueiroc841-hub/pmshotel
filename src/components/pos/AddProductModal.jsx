
import React, { useState } from 'react';
import { X, Package, DollarSign, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AddProductModal = ({ onClose, onSave }) => {
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        category: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, price: parseFloat(formData.price) });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
                <div className="p-6 border-b flex justify-between items-center">
                    <h3 className="text-xl font-bold">Agregar Nuevo Producto al POS</h3>
                    <Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Producto</label>
                        <div className="relative"><Package className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input-field pl-10" required /></div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Precio</label>
                        <div className="relative"><DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/><input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="input-field pl-10" required /></div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                        <div className="relative"><Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/><input type="text" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="input-field pl-10" required /></div>
                    </div>
                    <div className="pt-4 border-t flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                        <Button type="submit" className="btn-primary">Guardar Producto</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProductModal;