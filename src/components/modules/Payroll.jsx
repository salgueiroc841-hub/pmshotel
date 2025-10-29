
        import React, { useState, useEffect, useCallback } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Plus, Search, Users, DollarSign, Calendar, Printer, X, ClipboardSignature as Signature, TrendingUp, TrendingDown, FileText } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import { supabase } from '@/lib/customSupabaseClient';
    import { useAuth } from '@/contexts/SupabaseAuthContext';

    const TransactionModal = ({ employee, onClose, onSave, type }) => {
        const [amount, setAmount] = useState('');
        const [description, setDescription] = useState(type === 'income' ? 'Bono' : 'Préstamo');
    
        const handleSubmit = (e) => {
            e.preventDefault();
            const transactionAmount = parseFloat(amount);
            if (isNaN(transactionAmount) || transactionAmount <= 0) {
                toast({ title: 'Monto inválido', variant: 'destructive' });
                return;
            }
            onSave(employee.id, { amount: transactionAmount, description }, type);
        };
    
        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 border-b flex justify-between items-center">
                            <h3 className="text-xl font-bold">{type === 'income' ? 'Registrar Ingreso Extra' : 'Registrar Préstamo/Descuento'}</h3>
                            <Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button>
                        </div>
                        <div className="p-6 space-y-4">
                            <p><strong>Empleado:</strong> {employee.name}</p>
                            <div><label className="label-form">Descripción</label><input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" /></div>
                            <div><label className="label-form">Monto</label><div className="relative"><DollarSign className="icon-input" /><input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="input-field pl-10" required /></div></div>
                        </div>
                        <div className="p-6 bg-gray-50 flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                            <Button type="submit" className="btn-primary">Guardar y Generar Comprobante</Button>
                        </div>
                    </form>
                </motion.div>
            </div>
        );
    };

    const VoucherModal = ({ transaction, onClose }) => {
        if (!transaction) return null;
        
        const handlePrint = () => {
            const printContents = document.getElementById("voucher-printable-area").innerHTML;
            const originalContents = document.body.innerHTML;
            document.body.innerHTML = `<div class="print-container">${printContents}</div>`;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload();
        };

        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                    <div id="voucher-printable-area" className="p-8 font-mono text-sm">
                        <h3 className="text-center font-bold text-lg mb-4">COMPROBANTE DE MOVIMIENTO</h3>
                        <p><strong>Fecha:</strong> {new Date(transaction.date).toLocaleString()}</p>
                        <p><strong>Empleado:</strong> {transaction.employeeName}</p>
                        <hr className="border-dashed my-3"/>
                        <p><strong>Tipo:</strong> {transaction.type === 'income' ? 'Ingreso Extra' : 'Descuento'}</p>
                        <p><strong>Descripción:</strong> {transaction.description}</p>
                        <p className="text-2xl font-bold my-4 text-center">MONTO: ${transaction.amount.toFixed(2)}</p>
                        <hr className="border-dashed my-3"/>
                        <div className="mt-16 text-center">
                            <Signature className="mx-auto w-10 h-10 text-gray-400 mb-2"/>
                            <p className="border-t border-gray-400 pt-2">Firma del Empleado</p>
                        </div>
                    </div>
                    <div className="p-6 bg-gray-50 flex justify-end gap-3 print-hidden">
                        <Button variant="outline" onClick={onClose}>Cerrar</Button>
                        <Button onClick={handlePrint} className="btn-primary"><Printer className="w-4 h-4 mr-2" />Imprimir</Button>
                    </div>
                </motion.div>
            </div>
        );
    };
    
    const PayrollReportModal = ({ employees, onClose }) => {
        const [selectedEmployeeId, setSelectedEmployeeId] = useState(employees[0]?.id || null);

        const handlePrint = () => {
            const printContents = document.getElementById("payroll-report-printable-area").innerHTML;
            const originalContents = document.body.innerHTML;
            document.body.innerHTML = `<div class="print-container">${printContents}</div>`;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload();
        };
        
        const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeId);

        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
                    <div className="p-6 border-b flex justify-between items-center print-hidden">
                        <h3 className="text-xl font-bold">Reporte de Nómina</h3>
                        <Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button>
                    </div>
                    <div id="payroll-report-printable-area" className="overflow-y-auto p-6">
                        <h2 className="text-center font-bold text-2xl mb-4">Reporte de Nómina - {new Date().toLocaleDateString()}</h2>
                        <div className="print-hidden mb-4">
                            <label className="label-form">Seleccionar Empleado para ver detalle:</label>
                            <select value={selectedEmployeeId || ''} onChange={e => setSelectedEmployeeId(parseInt(e.target.value))} className="input-field">
                                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                            </select>
                        </div>
                        {selectedEmployee && (
                            <div className="mt-6 border p-4 rounded-lg">
                                <h4 className="font-bold text-lg mb-4">Detalle de: {selectedEmployee.name}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                                    <div>
                                        <p className="font-semibold text-green-600">Ingresos (+)</p>
                                        <div className="pl-2 border-l-2 border-green-500 mt-2 space-y-1">
                                            <p className="flex justify-between"><span>Salario Base:</span> <span>${(selectedEmployee.salary || 0).toFixed(2)}</span></p>
                                            {(selectedEmployee.payroll_movements?.filter(m => m.type === 'income') || []).map(inc => <p key={inc.id} className="flex justify-between text-xs"><span>{inc.description} ({new Date(inc.date).toLocaleDateString()}):</span> <span>${inc.amount.toFixed(2)}</span></p>)}
                                        </div>
                                        <p className="flex justify-between font-bold mt-2 border-t pt-1"><span>Total Ingresos:</span> <span>${((selectedEmployee.salary || 0) + (selectedEmployee.extraIncome || 0)).toFixed(2)}</span></p>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-red-600">Deducciones (-)</p>
                                        <div className="pl-2 border-l-2 border-red-500 mt-2 space-y-1">
                                            {(selectedEmployee.payroll_movements?.filter(m => m.type === 'deduction' || m.type === 'consumption') || []).map(ded => <p key={ded.id} className="flex justify-between text-xs"><span>{ded.description} ({new Date(ded.date).toLocaleDateString()}):</span> <span>-${ded.amount.toFixed(2)}</span></p>)}
                                        </div>
                                        <p className="flex justify-between font-bold mt-2 border-t pt-1"><span>Total Deducciones:</span> <span>-${(selectedEmployee.deductions || 0).toFixed(2)}</span></p>
                                    </div>
                                </div>
                                <p className="text-right font-bold text-xl mt-4">PAGO NETO: <span className="text-[#0057B7]">${selectedEmployee.netPay.toFixed(2)}</span></p>
                            </div>
                        )}
                    </div>
                    <div className="p-6 bg-gray-50 mt-auto flex justify-end gap-3 print-hidden">
                        <Button variant="outline" onClick={onClose}>Cerrar</Button>
                        <Button onClick={handlePrint} className="btn-primary"><Printer className="w-4 h-4 mr-2"/>Imprimir Reporte</Button>
                    </div>
                </motion.div>
            </div>
        );
    };

    const Payroll = ({ setActiveModule }) => {
      const { user } = useAuth();
      const [employees, setEmployees] = useState([]);
      const [searchTerm, setSearchTerm] = useState('');
      const [showTransactionModal, setShowTransactionModal] = useState(false);
      const [showVoucherModal, setShowVoucherModal] = useState(false);
      const [showReportModal, setShowReportModal] = useState(false);
      const [selectedEmployee, setSelectedEmployee] = useState(null);
      const [lastTransaction, setLastTransaction] = useState(null);
      const [transactionType, setTransactionType] = useState('deduction');
      const [loading, setLoading] = useState(true);
    
      const calculateNetPay = (emp) => {
        const movements = emp.payroll_movements || [];
        const extraIncome = movements.filter(m => m.type === 'income').reduce((sum, item) => sum + item.amount, 0);
        const totalDeductions = movements.filter(m => m.type === 'deduction' || m.type === 'consumption').reduce((sum, item) => sum + item.amount, 0);
        const netPay = (emp.salary || 0) + extraIncome - totalDeductions;
        return { ...emp, extraIncome, deductions: totalDeductions, netPay };
      };

      const loadEmployees = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase.from('employees').select('*, payroll_movements(*)');
        if (error) {
            toast({ title: "Error", description: "No se pudo cargar la nómina.", variant: "destructive" });
        } else {
            setEmployees(data.map(calculateNetPay));
        }
        setLoading(false);
      }, []);

      useEffect(() => {
        loadEmployees();
      }, [loadEmployees]);
    
      const handleNewEmployee = () => {
          if(setActiveModule) {
            setActiveModule('settings');
          } else {
            toast({ title: "Acción no disponible", description: "No se puede cambiar de módulo desde aquí."})
          }
      }
      
      const handleOpenTransactionModal = (employee, type) => {
        setSelectedEmployee(employee);
        setTransactionType(type);
        setShowTransactionModal(true);
      };
    
      const handleSaveTransaction = async (employeeId, transactionData, type) => {
        const { error } = await supabase.from('payroll_movements').insert({ employee_id: employeeId, type, ...transactionData });
        
        if (error) {
            toast({ title: 'Error', description: 'No se pudo registrar el movimiento.', variant: 'destructive' });
            return;
        }

        if (type === 'deduction') {
            const transactionForCashClosing = {
                id: `payroll_${Date.now()}`, type: 'payroll_loan',
                description: `${transactionData.description} a ${selectedEmployee.name}`,
                amount: transactionData.amount, date: new Date().toISOString(),
                user: user.email
            };
            const allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
            localStorage.setItem('pms_transactions', JSON.stringify([...allTransactions, transactionForCashClosing]));
            window.dispatchEvent(new Event('storage'));
        }
        
        setLastTransaction({ ...transactionData, employeeName: selectedEmployee.name, date: new Date().toISOString(), type });
        setShowTransactionModal(false);
        setShowVoucherModal(true);
        toast({ title: 'Movimiento Registrado' });
        loadEmployees();
      };
    
      const filteredEmployees = employees.filter(emp =>
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.position && emp.position.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    
      const totalPayroll = employees.reduce((sum, emp) => sum + emp.netPay, 0);
    
      return (
        <>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div><h2 className="text-3xl font-bold text-gray-900">Nómina</h2><p className="text-gray-600 mt-1">Gestiona empleados y pagos</p></div>
            <div className="flex items-center space-x-3">
              <Button onClick={() => setShowReportModal(true)} variant="outline" className="flex items-center space-x-2"><FileText className="w-4 h-4" /><span>Generar Nómina</span></Button>
              <Button onClick={handleNewEmployee} className="btn-primary flex items-center space-x-2"><Plus className="w-4 h-4" /><span>Nuevo Empleado</span></Button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card"><div className="flex items-center justify-between mb-2"><p className="text-sm text-gray-600">Total Empleados</p><Users className="w-5 h-5 text-gray-400" /></div><p className="text-3xl font-bold text-gray-900">{employees.length}</p></div>
            <div className="card"><div className="flex items-center justify-between mb-2"><p className="text-sm text-gray-600">Nómina Total</p><DollarSign className="w-5 h-5 text-gray-400" /></div><p className="text-3xl font-bold text-[#0057B7]">${totalPayroll.toLocaleString('en-US', {minimumFractionDigits: 2})}</p></div>
            <div className="card"><div className="flex items-center justify-between mb-2"><p className="text-sm text-gray-600">Próximo Pago</p><Calendar className="w-5 h-5 text-gray-400" /></div><p className="text-lg font-bold text-gray-900">30 Nov 2024</p></div>
          </div>
          <div className="card">
            <div className="relative mb-6"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" placeholder="Buscar empleado..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10"/></div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="border-b border-gray-200"><th className="th-cell">Empleado</th><th className="th-cell text-right">Salario Base</th><th className="th-cell text-right">Ingresos Extra</th><th className="th-cell text-right">Deducciones</th><th className="th-cell text-right">Pago Neto</th><th className="th-cell text-center">Acciones</th></tr></thead>
                <tbody>
                  {loading && <tr><td colSpan="6" className="text-center p-8">Cargando...</td></tr>}
                  {!loading && filteredEmployees.map((employee) => (
                    <motion.tr key={employee.id} whileHover={{ backgroundColor: '#F9FAFB' }} className="border-b border-gray-100">
                      <td className="py-4 px-4"><div className="flex items-center space-x-3"><div className="w-10 h-10 bg-[#0057B7] rounded-full flex items-center justify-center"><span className="text-white font-bold text-sm">{employee.name.split(' ').map(n => n[0]).join('')}</span></div><span className="font-medium text-gray-900">{employee.name}</span></div></td>
                      <td className="py-4 px-4 text-right text-gray-900">${(employee.salary || 0).toFixed(2)}</td>
                      <td className="py-4 px-4 text-right text-green-600">+${(employee.extraIncome || 0).toFixed(2)}</td>
                      <td className="py-4 px-4 text-right text-red-600">-${(employee.deductions || 0).toFixed(2)}</td>
                      <td className="py-4 px-4 text-right font-bold text-[#0057B7]">${employee.netPay.toFixed(2)}</td>
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                            <Button onClick={() => handleOpenTransactionModal(employee, 'income')} variant="outline" size="icon" className="h-8 w-8 border-green-500 text-green-500 hover:bg-green-50 hover:text-green-600"><TrendingUp className="w-4 h-4"/></Button>
                            <Button onClick={() => handleOpenTransactionModal(employee, 'deduction')} variant="outline" size="icon" className="h-8 w-8 border-red-500 text-red-500 hover:bg-red-50 hover:text-red-600"><TrendingDown className="w-4 h-4"/></Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <AnimatePresence>
            {showTransactionModal && <TransactionModal employee={selectedEmployee} type={transactionType} onClose={() => setShowTransactionModal(false)} onSave={handleSaveTransaction} />}
            {showVoucherModal && <VoucherModal transaction={lastTransaction} onClose={() => setShowVoucherModal(false)} />}
            {showReportModal && <PayrollReportModal employees={employees} onClose={() => setShowReportModal(false)} />}
        </AnimatePresence>
        </>
      );
    };
    
    export default Payroll;
      