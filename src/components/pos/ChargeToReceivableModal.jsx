
import React, { useState, useEffect, useCallback } from 'react';
    import { motion } from 'framer-motion';
    import { X, Search, User, Plus } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { supabase } from '@/lib/customSupabaseClient';
    import { toast } from '@/components/ui/use-toast';
    
    const NewAccountSubModal = ({ onClose, onSave }) => {
        const [clientName, setClientName] = useState('');
        const [idNumber, setIdNumber] = useState('');
        const [dueDate, setDueDate] = useState('');

        const handleSubmit = (e) => {
            e.preventDefault();
            if (!clientName || !idNumber || !dueDate) {
                toast({ title: 'Datos incompletos', variant: 'destructive' });
                return;
            }
            onSave({ clientName, idNumber, dueDate });
        };

        return (
            <div className="absolute inset-0 bg-white z-10 p-6 flex flex-col">
                <h4 className="font-bold mb-4">Registrar Nuevo Cliente de Crédito</h4>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div><label className="label-form">Nombre</label><input type="text" value={clientName} onChange={e => setClientName(e.target.value)} className="input-field" required /></div>
                    <div><label className="label-form">Cédula/RUC</label><input type="text" value={idNumber} onChange={e => setIdNumber(e.target.value)} className="input-field" required /></div>
                    <div><label className="label-form">Fecha Vencimiento</label><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="input-field" required /></div>
                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                        <Button type="submit" className="btn-primary">Crear y Seleccionar</Button>
                    </div>
                </form>
            </div>
        );
    };

    const ChargeToReceivableModal = ({ onClose, onConfirm }) => {
        const [accounts, setAccounts] = useState([]);
        const [searchTerm, setSearchTerm] = useState('');
        const [selectedAccountId, setSelectedAccountId] = useState(null);
        const [showNewAccountForm, setShowNewAccountForm] = useState(false);

        const fetchAccounts = useCallback(async () => {
            const { data, error } = await supabase.from('accounts_receivable').select('*');
            if (error) toast({ title: "Error", variant: "destructive" });
            else setAccounts(data || []);
        }, []);

        useEffect(() => {
            fetchAccounts();
        }, [fetchAccounts]);

        const filteredAccounts = accounts.filter(acc =>
            acc.client_name.toLowerCase().includes(searchTerm.toLowerCase())
        );

        const handleConfirm = () => {
            if (selectedAccountId) {
                const account = accounts.find(a => a.id === selectedAccountId);
                onConfirm(selectedAccountId, account.client_name);
            }
        };

        const handleSaveNewAccount = async (newAccountData) => {
            const { data, error } = await supabase.from('accounts_receivable').insert({
                client_name: newAccountData.clientName,
                id_number: newAccountData.idNumber, 
                due_date: newAccountData.dueDate,
                total_amount: 0,
                paid_amount: 0,
                balance: 0,
                status: 'pending',
                charges: [],
                payments: []
            }).select().single();

            if (error) {
                toast({ title: "Error al crear cuenta", variant: "destructive", description: error.message });
            } else {
                toast({ title: "Cuenta creada" });
                await fetchAccounts();
                setSelectedAccountId(data.id);
                setShowNewAccountForm(false);
            }
        };

        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[80vh] flex flex-col relative overflow-hidden"
                >
                    <div className="p-6 border-b flex justify-between items-center">
                        <h3 className="text-xl font-bold">Cargar a Cuenta por Cobrar</h3>
                        <Button variant="ghost" size="icon" onClick={onClose}>
                            <X className="w-5 h-5" />
                        </Button>
                    </div>
                    <div className="p-6 flex-grow overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <div className="relative flex-grow">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Buscar cuenta por cliente..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="input-field pl-10"
                                />
                            </div>
                            <Button variant="outline" className="ml-2" onClick={() => setShowNewAccountForm(true)}><Plus className="w-4 h-4 mr-2"/>Nuevo</Button>
                        </div>
                        <div className="space-y-2">
                            {filteredAccounts.map(account => (
                                <div
                                    key={account.id}
                                    onClick={() => setSelectedAccountId(account.id)}
                                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all ${selectedAccountId === account.id ? 'bg-[#0057B7] text-white shadow-md' : 'hover:bg-gray-100'}`}
                                >
                                    <div className="flex items-center">
                                        <User className="w-5 h-5 mr-3" />
                                        <div>
                                            <p className="font-medium">{account.client_name}</p>
                                            <p className={`text-sm ${selectedAccountId === account.id ? 'text-blue-200' : 'text-gray-500'}`}>Saldo: ${(account.balance || 0).toFixed(2)}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                             {filteredAccounts.length === 0 && (
                                <p className="text-center text-gray-500 py-4">No se encontraron cuentas.</p>
                            )}
                        </div>
                    </div>
                    <div className="p-6 bg-gray-50 flex justify-end gap-3 mt-auto">
                        <Button variant="outline" onClick={onClose}>Cancelar</Button>
                        <Button onClick={handleConfirm} disabled={!selectedAccountId} className="btn-primary">
                            Confirmar Cargo
                        </Button>
                    </div>
                    {showNewAccountForm && (
                        <NewAccountSubModal
                            onClose={() => setShowNewAccountForm(false)}
                            onSave={handleSaveNewAccount}
                        />
                    )}
                </motion.div>
            </div>
        );
    };

    export default ChargeToReceivableModal;
