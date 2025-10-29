
import React, { useState, useEffect, useCallback } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Plus, Search, AlertCircle, Printer, DollarSign, X, FileText, User } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import { supabase } from '@/lib/customSupabaseClient';
    import { useAuth } from '@/contexts/SupabaseAuthContext';

    const NewAccountModal = ({ onClose, onSave }) => {
        const [clientName, setClientName] = useState('');
        const [idNumber, setIdNumber] = useState('');
        const [dueDate, setDueDate] = useState('');

        const handleSubmit = (e) => {
            e.preventDefault();
            if (!clientName || !idNumber || !dueDate) {
                toast({ title: 'Datos incompletos', description: 'Asegúrate de llenar todos los campos requeridos.', variant: 'destructive' });
                return;
            }
            onSave({ clientName, idNumber, dueDate });
        };
        
        return (
             <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 border-b flex items-center justify-between"><h3 className="text-xl font-bold">Crear Nueva Cuenta por Cobrar</h3><Button onClick={onClose} variant="ghost" size="icon"><X /></Button></div>
                        <div className="p-6 space-y-4">
                            <div><label className="label-form">Nombre del Cliente o Agencia</label><div className="relative"><User className="icon-input"/><input type="text" value={clientName} onChange={e => setClientName(e.target.value)} className="input-field pl-10" required /></div></div>
                            <div><label className="label-form">Cédula o RUC</label><div className="relative"><User className="icon-input"/><input type="text" value={idNumber} onChange={e => setIdNumber(e.target.value)} className="input-field pl-10" required /></div></div>
                            <div><label className="label-form">Fecha de Vencimiento</label><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="input-field" required /></div>
                        </div>
                        <div className="p-6 bg-gray-50 flex justify-end"><Button type="submit" className="btn-primary">Crear Cuenta</Button></div>
                    </form>
                </motion.div>
            </div>
        );
    };

    const PaymentModal = ({ account, onClose, onSave }) => {
        const [amount, setAmount] = useState('');
        const [method, setMethod] = useState('Efectivo');
        const [paymentMethods, setPaymentMethods] = useState(['Efectivo', 'Tarjeta', 'Transferencia']);

        useEffect(() => {
          const storedMethods = JSON.parse(localStorage.getItem('pms_payment_methods') || '[]');
          if(storedMethods.length > 0) setPaymentMethods(storedMethods);
        }, []);

        const handleSubmit = (e) => {
            e.preventDefault();
            const paymentAmount = parseFloat(amount);
            if (isNaN(paymentAmount) || paymentAmount <= 0 || paymentAmount > account.balance) {
                toast({ title: 'Monto inválido', description: 'El monto debe ser positivo y no mayor al saldo.', variant: 'destructive' });
                return;
            }
            onSave(account.id, paymentAmount, method);
        };

        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 border-b flex items-center justify-between"><h3 className="text-xl font-bold">Registrar Abono</h3><Button onClick={onClose} variant="ghost" size="icon"><X /></Button></div>
                        <div className="p-6 space-y-4">
                            <p><strong>Cliente:</strong> {account.client_name}</p>
                            <p><strong>Saldo Actual:</strong> <span className="font-bold text-red-600">${account.balance.toFixed(2)}</span></p>
                            <div><label className="label-form">Monto a Abonar</label><div className="relative"><DollarSign className="icon-input"/><input type="number" max={account.balance} value={amount} onChange={e => setAmount(e.target.value)} className="input-field pl-10" required /></div></div>
                            <div><label className="label-form">Método de Pago</label><select value={method} onChange={e => setMethod(e.target.value)} className="input-field">{paymentMethods.map(m => <option key={m}>{m}</option>)}</select></div>
                        </div>
                        <div className="p-6 bg-gray-50 flex justify-end"><Button type="submit" className="btn-primary">Registrar Pago</Button></div>
                    </form>
                </motion.div>
            </div>
        );
    };
    
    const StatementModal = ({ account, onClose }) => {
        if (!account) return null;
    
        const handlePrint = () => {
            const printContents = document.getElementById("statement-printable-area").innerHTML;
            const originalContents = document.body.innerHTML;
            document.body.innerHTML = `<div id="printable-area">${printContents}</div>`;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload();
        };
    
        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
                    <div className="p-6 border-b flex justify-between items-center print-hidden">
                        <h3 className="text-xl font-bold">Estado de Cuenta</h3>
                        <Button onClick={onClose} variant="ghost" size="icon"><X /></Button>
                    </div>
                    <div id="statement-printable-area" className="p-8 overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-2">Estado de Cuenta</h2>
                        <p className="text-gray-600 mb-6">Cliente: <span className="font-semibold">{account.client_name}</span></p>
                        
                        <h4 className="font-bold text-lg mb-3">Cargos</h4>
                        <div className="space-y-2 mb-6">
                            {account.charges?.map(charge => (
                                <div key={charge.id} className="flex justify-between p-2 bg-gray-50 rounded-md">
                                    <span>{charge.description} ({new Date(charge.date).toLocaleDateString()})</span>
                                    <span className="font-mono">${charge.amount.toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
    
                        <h4 className="font-bold text-lg mb-3">Abonos</h4>
                        <div className="space-y-2 mb-6">
                            {account.payments?.map(payment => (
                                <div key={payment.id} className="flex justify-between p-2 bg-green-50 rounded-md">
                                    <span>Abono ({payment.method}) - {new Date(payment.date).toLocaleDateString()} por {payment.user}</span>
                                    <span className="font-mono text-green-700">-${payment.amount.toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
    
                        <div className="mt-8 pt-4 border-t-2 text-right">
                            <p className="text-gray-600">Monto Total: <span className="font-semibold">${account.total_amount.toFixed(2)}</span></p>
                            <p className="text-gray-600">Total Pagado: <span className="font-semibold text-green-700">${account.paid_amount.toFixed(2)}</span></p>
                            <p className="text-2xl font-bold mt-2">Saldo Pendiente: <span className="text-red-600">${account.balance.toFixed(2)}</span></p>
                        </div>
                    </div>
                    <div className="p-6 bg-gray-50 mt-auto flex justify-end gap-3 print-hidden">
                        <Button variant="outline" onClick={onClose}>Cerrar</Button>
                        <Button onClick={handlePrint} className="btn-primary"><Printer className="w-4 h-4 mr-2"/>Imprimir</Button>
                    </div>
                </motion.div>
            </div>
        );
    };

    const AccountsReceivable = () => {
      const { user } = useAuth();
      const [accounts, setAccounts] = useState([]);
      const [searchTerm, setSearchTerm] = useState('');
      const [showNewAccountModal, setShowNewAccountModal] = useState(false);
      const [showPaymentModal, setShowPaymentModal] = useState(false);
      const [showStatementModal, setShowStatementModal] = useState(false);
      const [selectedAccount, setSelectedAccount] = useState(null);
      const [loading, setLoading] = useState(true);

      const fetchAccounts = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase.from('accounts_receivable').select('*').order('created_at', { ascending: false });
        if (error) {
          toast({ title: 'Error', description: 'No se pudieron cargar las cuentas.', variant: 'destructive' });
          console.error(error);
        } else {
          setAccounts(data);
        }
        setLoading(false);
      }, []);

      useEffect(() => {
        fetchAccounts();
      }, [fetchAccounts]);
      
      const handleSaveNewAccount = async (newAccountData) => {
        const newAccount = {
            client_name: newAccountData.clientName,
            id_number: newAccountData.idNumber,
            total_amount: 0,
            paid_amount: 0,
            balance: 0,
            due_date: newAccountData.dueDate,
            status: 'pending',
            created_by_user_id: user.id,
            charges: [],
            payments: []
        };
        
        const { data, error } = await supabase.from('accounts_receivable').insert(newAccount).select();

        if (error) {
             toast({ title: 'Error', description: 'No se pudo crear la cuenta.', variant: 'destructive' });
             console.error(error);
        } else {
            setAccounts(prev => [data[0], ...prev]);
            toast({ title: 'Cuenta Creada', description: `La cuenta para ${newAccount.client_name} ha sido creada.` });
            setShowNewAccountModal(false);
        }
      };
      
      const handleOpenPaymentModal = (account) => {
        setSelectedAccount(account);
        setShowPaymentModal(true);
      };
      
      const handleOpenStatementModal = (account) => {
        setSelectedAccount(account);
        setShowStatementModal(true);
      };

      const handleSavePayment = async (accountId, amount, method) => {
          const accountToUpdate = accounts.find(acc => acc.id === accountId);
          if (!accountToUpdate) return;
          
          const newPaidAmount = accountToUpdate.paid_amount + amount;
          const newBalance = accountToUpdate.balance - amount;
          const newPayment = { id: Date.now(), date: new Date().toISOString(), amount, method, user: user.email };
          const updatedPayments = [...(accountToUpdate.payments || []), newPayment];
          
          const { data, error } = await supabase
            .from('accounts_receivable')
            .update({
                paid_amount: newPaidAmount,
                balance: newBalance,
                status: newBalance <= 0 ? 'paid' : 'partial',
                payments: updatedPayments,
            })
            .eq('id', accountId)
            .select();

          if (error) {
              toast({ title: 'Error al registrar el pago', variant: 'destructive' });
              console.error(error);
          } else {
              setAccounts(prev => prev.map(acc => acc.id === accountId ? data[0] : acc));
              
              const transaction = {
                id: `cxc_${Date.now()}`,
                type: 'Receivable Payment',
                description: `Abono CxC - ${selectedAccount.client_name}`,
                amount: amount,
                method: method,
                date: new Date().toISOString(),
                user: user.email
              };
              const allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
              localStorage.setItem('pms_transactions', JSON.stringify([...allTransactions, transaction]));
              window.dispatchEvent(new Event('storage'));

              toast({ title: 'Abono Registrado', description: `Se registró un pago de $${amount.toFixed(2)}.`});
              setShowPaymentModal(false);
              setSelectedAccount(null);
          }
      };

      const getStatusInfo = (status) => ({
        'paid': { label: 'Pagado', color: 'badge-success' },
        'partial': { label: 'Pago Parcial', color: 'badge-warning' },
        'overdue': { label: 'Vencido', color: 'badge-danger' },
        'pending': { label: 'Pendiente', color: 'badge-info' }
      }[status] || { label: status, color: 'badge-info' });

      const filteredAccounts = accounts.filter(acc => acc.client_name.toLowerCase().includes(searchTerm.toLowerCase()));
      const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
      const overdueCount = accounts.filter(acc => acc.status !== 'paid' && new Date(acc.due_date) < new Date()).length;

      return (
        <>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div><h2 className="text-3xl font-bold text-gray-900">Cuentas por Cobrar</h2><p className="text-gray-600 mt-1">Gestiona créditos y pagos pendientes</p></div>
            <div className="flex items-center gap-2">
                <Button onClick={() => setShowNewAccountModal(true)} className="btn-primary flex items-center space-x-2"><Plus className="w-4 h-4" /><span>Nueva Cuenta</span></Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card"><p className="text-sm text-gray-600 mb-2">Total por Cobrar</p><p className="text-3xl font-bold text-gray-900">${totalBalance.toLocaleString('en-US', {minimumFractionDigits: 2})}</p></div>
            <div className="card"><p className="text-sm text-gray-600 mb-2">Cuentas Vencidas</p><p className="text-3xl font-bold text-[#D32F2F]">{overdueCount}</p></div>
          </div>

          <div className="card">
            <div className="relative mb-6"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" placeholder="Buscar por cliente..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10" /></div>
            <div className="space-y-4">
              {loading && <div className="text-center">Cargando cuentas...</div>}
              {!loading && filteredAccounts.map((account) => {
                const isOverdue = account.status !== 'paid' && new Date(account.due_date) < new Date();
                const statusInfo = getStatusInfo(isOverdue ? 'overdue' : account.status);
                return (
                  <motion.div key={account.id} whileHover={{ scale: 1.01 }} className="bg-gray-50 rounded-xl p-6 border">
                    <div className="flex items-start justify-between mb-4">
                      <div><h3 className="text-lg font-bold text-gray-900">{account.client_name}</h3><p className="text-sm text-gray-600 mt-1">Vencimiento: {new Date(account.due_date).toLocaleDateString()}</p></div>
                      <span className={`badge ${statusInfo.color}`}>{statusInfo.label}</span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div><p className="text-xs text-gray-600">Monto Total</p><p className="text-lg font-bold">${account.total_amount.toLocaleString('en-US', {minimumFractionDigits: 2})}</p></div>
                      <div><p className="text-xs text-gray-600">Pagado</p><p className="text-lg font-bold text-green-600">${account.paid_amount.toLocaleString('en-US', {minimumFractionDigits: 2})}</p></div>
                      <div><p className="text-xs text-gray-600">Saldo</p><p className="text-lg font-bold text-[#D32F2F]">${account.balance.toLocaleString('en-US', {minimumFractionDigits: 2})}</p></div>
                      <div className="flex items-center justify-end gap-2">
                        <Button onClick={() => handleOpenStatementModal(account)} variant="outline" size="icon"><FileText className="w-4 h-4"/></Button>
                        <Button onClick={() => handleOpenPaymentModal(account)} variant="outline" disabled={account.balance <= 0}>Abonar</Button>
                      </div>
                    </div>

                    {isOverdue && (<div className="mt-4 flex items-center space-x-2 text-sm text-[#D32F2F] bg-red-50 p-3 rounded-lg"><AlertCircle className="w-4 h-4" /><span>Esta cuenta está vencida.</span></div>)}
                  </motion.div>
                )
              })}
              {!loading && filteredAccounts.length === 0 && <div className="text-center text-gray-500 py-8">No se encontraron cuentas.</div>}
            </div>
          </div>
        </div>
        <AnimatePresence>
            {showNewAccountModal && <NewAccountModal onClose={() => setShowNewAccountModal(false)} onSave={handleSaveNewAccount} />}
            {showPaymentModal && <PaymentModal account={selectedAccount} onClose={() => setShowPaymentModal(false)} onSave={handleSavePayment} />}
            {showStatementModal && <StatementModal account={selectedAccount} onClose={() => setShowStatementModal(false)} />}
        </AnimatePresence>
        </>
      );
    };

    export default AccountsReceivable;
