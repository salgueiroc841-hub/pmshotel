
import React, { useState, useEffect } from 'react';
    import { motion } from 'framer-motion';
    import { X, Search, Briefcase } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    
    const ChargeToEmployeeModal = ({ onClose, onConfirm }) => {
        const [employees, setEmployees] = useState([]);
        const [searchTerm, setSearchTerm] = useState('');
        const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
    
        useEffect(() => {
            const storedEmployees = localStorage.getItem('pms_employees');
            if (storedEmployees) {
                setEmployees(JSON.parse(storedEmployees));
            }
        }, []);
    
        const filteredEmployees = employees.filter(emp =>
            emp.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    
        const handleConfirm = () => {
            if (selectedEmployeeId) {
                onConfirm(selectedEmployeeId);
            }
        };
    
        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[80vh] flex flex-col"
                >
                    <div className="p-6 border-b flex justify-between items-center">
                        <h3 className="text-xl font-bold">Cargar Consumo a Empleado</h3>
                        <Button variant="ghost" size="icon" onClick={onClose}>
                            <X className="w-5 h-5" />
                        </Button>
                    </div>
                    <div className="p-6 flex-grow overflow-y-auto">
                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Buscar empleado..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="input-field pl-10"
                            />
                        </div>
                        <div className="space-y-2">
                            {filteredEmployees.map(employee => (
                                <div
                                    key={employee.id}
                                    onClick={() => setSelectedEmployeeId(employee.id)}
                                    className={`flex items-center p-3 rounded-lg cursor-pointer transition-all ${selectedEmployeeId === employee.id ? 'bg-[#0057B7] text-white shadow-md' : 'hover:bg-gray-100'}`}
                                >
                                    <Briefcase className="w-5 h-5 mr-3" />
                                    <div>
                                        <p className="font-medium">{employee.name}</p>
                                        <p className={`text-sm ${selectedEmployeeId === employee.id ? 'text-blue-200' : 'text-gray-500'}`}>{employee.position}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="p-6 bg-gray-50 flex justify-end gap-3">
                        <Button variant="outline" onClick={onClose}>Cancelar</Button>
                        <Button onClick={handleConfirm} disabled={!selectedEmployeeId} className="btn-primary">
                            Confirmar Cargo
                        </Button>
                    </div>
                </motion.div>
            </div>
        );
    };
    
    export default ChargeToEmployeeModal;
