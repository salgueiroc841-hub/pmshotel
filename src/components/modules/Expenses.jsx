
    import React, { useState, useEffect } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { DollarSign, Plus, Trash2, Calendar, Search } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    
    const NewExpenseModal = ({ onClose, onSave }) => {
        const [description, setDescription] = useState('');
        const [amount, setAmount] = useState('');
    
        const handleSubmit = (e) => {
            e.preventDefault();
            const expenseAmount = parseFloat(amount);
            if (!description || isNaN(expenseAmount) || expenseAmount <= 0) {
                toast({ title: 'Datos Inválidos', description: 'Por favor, completa todos los campos.', variant: 'destructive' });
                return;
            }
            onSave({ description, amount: expenseAmount });
        };
    
        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 border-b"><h3 className="text-xl font-bold">Registrar Nuevo Gasto</h3></div>
                        <div className="p-6 space-y-4">
                            <div><label className="label-form">Descripción</label><input type="text" value={description} onChange={e => setDescription(e.target.value)} className="input-field" placeholder="Ej: Compra de artículos de limpieza" required/></div>
                            <div><label className="label-form">Monto</label><div className="relative"><DollarSign className="icon-input" /><input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="input-field pl-10" placeholder="0.00" required/></div></div>
                        </div>
                        <div className="p-6 bg-gray-50 flex justify-end gap-3"><Button type="button" variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" className="btn-primary">Guardar Gasto</Button></div>
                    </form>
                </motion.div>
            </div>
        );
    };
    
    const Expenses = () => {
      const [expenses, setExpenses] = useState([]);
      const [showNewExpenseModal, setShowNewExpenseModal] = useState(false);
      const [searchTerm, setSearchTerm] = useState('');
      const [dateFilter, setDateFilter] = useState('');
    
      useEffect(() => {
        const storedRegister = JSON.parse(localStorage.getItem('pms_cash_register'));
        if (storedRegister && storedRegister.status === 'open') {
            const allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
            const shiftExpenses = allTransactions.filter(t => t.type === 'expense' && new Date(t.date) >= new Date(storedRegister.openTime));
            setExpenses(shiftExpenses);
        }
      }, []);
    
      const handleSaveExpense = (expenseData) => {
        const newExpense = {
            ...expenseData,
            id: `exp_${Date.now()}`,
            type: 'expense',
            date: new Date().toISOString(),
            user: JSON.parse(localStorage.getItem('pms_user'))?.username || 'Admin'
        };
        const allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
        localStorage.setItem('pms_transactions', JSON.stringify([...allTransactions, newExpense]));
        setExpenses(prev => [newExpense, ...prev]);
        setShowNewExpenseModal(false);
        toast({ title: 'Gasto Registrado', description: 'El gasto ha sido añadido y se reflejará en el cierre de caja.' });
        window.dispatchEvent(new Event('storage'));
      };
      
      const filteredExpenses = expenses.filter(expense => {
          const matchesSearch = expense.description.toLowerCase().includes(searchTerm.toLowerCase());
          const matchesDate = !dateFilter || expense.date.startsWith(dateFilter);
          return matchesSearch && matchesDate;
      });
    
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div><h2 className="text-3xl font-bold text-gray-900">Egresos y Gastos</h2><p className="text-gray-600 mt-1">Registra los gastos operativos del turno actual</p></div>
            <Button onClick={() => setShowNewExpenseModal(true)} className="btn-primary"><Plus className="w-4 h-4 mr-2"/>Nuevo Gasto</Button>
          </div>
          <div className="card">
            <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="relative flex-grow"><Search className="icon-input" /><input type="text" placeholder="Buscar por descripción..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="input-field pl-10" /></div>
                <div className="relative"><Calendar className="icon-input" /><input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="input-field pl-10" /></div>
            </div>
            <div className="space-y-3">
              {filteredExpenses.length > 0 ? filteredExpenses.map(expense => (
                <div key={expense.id} className="bg-gray-50 p-4 rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-medium">{expense.description}</p>
                    <p className="text-xs text-gray-500">{new Date(expense.date).toLocaleString()} - {expense.user}</p>
                  </div>
                  <p className="font-bold text-red-600 text-lg">-${expense.amount.toFixed(2)}</p>
                </div>
              )) : (
                <div className="text-center py-10 text-gray-500">No hay gastos registrados para los filtros seleccionados.</div>
              )}
            </div>
          </div>
          <AnimatePresence>
            {showNewExpenseModal && <NewExpenseModal onClose={() => setShowNewExpenseModal(false)} onSave={handleSaveExpense} />}
          </AnimatePresence>
        </div>
      );
    };
    
    export default Expenses;
  