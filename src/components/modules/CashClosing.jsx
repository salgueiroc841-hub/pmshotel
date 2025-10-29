
import React, { useState, useEffect, useCallback } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Printer, DollarSign, LogIn, LogOut, FileText, X, Briefcase, CreditCard, Archive, RotateCcw } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import { supabase } from '@/lib/customSupabaseClient';
    import { useAuth } from '@/contexts/SupabaseAuthContext';

    const OpenRegisterModal = ({ onClose, onOpen }) => {
        const [initialAmount, setInitialAmount] = useState('');
        const handleSubmit = (e) => { e.preventDefault(); const amount = parseFloat(initialAmount); if (isNaN(amount) || amount < 0) { toast({ title: 'Monto Inválido', variant: 'destructive' }); return; } onOpen(amount); };
        return (<div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"><motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-md w-full"><form onSubmit={handleSubmit}><div className="p-6 border-b"><h3 className="text-xl font-bold">Abrir Caja</h3><p className="text-gray-600 mt-1">Ingresa el fondo base para iniciar tu turno.</p></div><div className="p-6"><label className="label-form">Monto Inicial (Fondo Base)</label><div className="relative"><DollarSign className="icon-input"/><input type="number" value={initialAmount} onChange={e => setInitialAmount(e.target.value)} placeholder="0.00" className="input-field pl-10 text-2xl font-bold h-14" autoFocus required /></div></div><div className="p-6 bg-gray-50 flex justify-end gap-3"><Button type="button" variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" className="btn-primary">Iniciar Turno</Button></div></form></motion.div></div>);
    };
    
    const CloseRegisterModal = ({ expectedTotals, onClose, onCloseRegister }) => {
        const [countedTotals, setCountedTotals] = useState({});
        const [notes, setNotes] = useState('');
        
        const handleCountChange = (method, value) => {
            setCountedTotals(prev => ({...prev, [method]: parseFloat(value) || 0}));
        };

        const totalCounted = Object.values(countedTotals).reduce((sum, val) => sum + val, 0);
        const totalExpected = Object.values(expectedTotals).reduce((sum, val) => sum + val, 0);
        const totalDifference = totalCounted - totalExpected;
        
        const handleSubmit = (e) => { e.preventDefault(); onCloseRegister(countedTotals, notes); };
        
        return (<div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"><motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-lg w-full"><form onSubmit={handleSubmit}><div className="p-6 border-b"><h3 className="text-xl font-bold">Cerrar Caja (Cierre Z)</h3><p className="text-gray-600 mt-1">Realiza el conteo final por método de pago y cierra tu turno.</p></div><div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
            {Object.entries(expectedTotals).map(([method, expectedAmount]) => (
                <div key={method}><label className="label-form">Monto Contado en <span className="font-bold">{method}</span> (Esperado: ${expectedAmount.toFixed(2)})</label><div className="relative"><DollarSign className="icon-input"/><input type="number" onChange={e => handleCountChange(method, e.target.value)} placeholder="0.00" className="input-field pl-10 text-lg font-bold h-12" required /></div></div>
            ))}
            <div className={`p-3 rounded-lg text-center ${totalDifference === 0 ? 'bg-gray-100' : totalDifference > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}><p className="font-bold text-lg">{totalDifference === 0 ? 'Caja Cuadrada' : totalDifference > 0 ? `Sobrante Total: $${totalDifference.toFixed(2)}` : `Faltante Total: $${Math.abs(totalDifference).toFixed(2)}`}</p></div>
            <div><label className="label-form">Observaciones</label><textarea value={notes} onChange={e => setNotes(e.target.value)} className="input-field" rows="2" placeholder="Añade notas sobre el cierre..."></textarea></div>
        </div><div className="p-6 bg-gray-50 flex justify-end gap-3"><Button type="button" variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" className="btn-danger">Confirmar y Cerrar Turno</Button></div></form></motion.div></div>);
    };
    
    const ReportModal = ({ reportData, onClose }) => {
        if (!reportData) return null;
        const { title, initial_amount, counted_cash, expected_cash, difference, notes, open_time, close_time, username, totals, movements, inventory } = reportData;
        const handlePrint = () => { const printContents = document.getElementById("report-printable-area").innerHTML; const originalContents = document.body.innerHTML; document.body.innerHTML = `<div id="printable-area">${printContents}</div>`; window.print(); document.body.innerHTML = originalContents; window.location.reload(); };
        
        const roomSales = movements.filter(m => m.type === 'Room Payment');
        const posSales = movements.filter(m => m.type === 'POS Sale');
        const roomChargePayments = movements.filter(m => m.type === 'Room Charge Payment');
        const receivablePayments = movements.filter(m => m.type === 'Receivable Payment');
        
        return (<div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"><motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col">
            <div className="p-6 border-b flex justify-between items-center print-hidden"><h3 className="text-xl font-bold">{title}</h3><Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button></div>
            <div id="report-printable-area" className="overflow-y-auto p-6 text-sm font-mono text-gray-800">
                <div className="text-center mb-4"><h4 className="font-bold text-lg">Hotel Paradise</h4><p className="text-xs">{title}</p></div>
                <p><strong>Usuario:</strong> {username}</p>
                <p><strong>Apertura:</strong> {open_time ? new Date(open_time).toLocaleString() : 'N/A'}</p>
                {close_time && <p><strong>Cierre:</strong> {new Date(close_time).toLocaleString()}</p>}
                <hr className="border-dashed my-3"/><p className="flex justify-between"><span>FONDO INICIAL:</span><span>${(initial_amount || 0).toFixed(2)}</span></p>
                
                <hr className="border-dashed my-3"/><p className="font-bold">RESUMEN DE INGRESOS</p>
                {Object.entries(totals.incomeByMethod).map(([method, amount]) => (<p key={method} className="flex justify-between ml-2"><span>{method}:</span><span>${(amount || 0).toFixed(2)}</span></p>))}
                <p className="flex justify-between font-bold"><span>TOTAL INGRESOS:</span><span>${(totals.totalIncome || 0).toFixed(2)}</span></p>
    
                <hr className="border-dashed my-3"/><p className="font-bold">DETALLE DE INGRESOS</p>
                {roomSales.length > 0 && <p className="font-semibold ml-2">Venta de Habitaciones:</p>}
                {roomSales.map(m => <p key={m.id} className="flex justify-between ml-4"><span>{m.description} ({m.method})</span><span>${(m.amount||0).toFixed(2)}</span></p>)}
                {posSales.length > 0 && <p className="font-semibold ml-2 mt-1">Ventas POS:</p>}
                {posSales.map(m => <p key={m.id} className="flex justify-between ml-4"><span>{m.description}</span><span>${(m.amount||0).toFixed(2)}</span></p>)}
                {roomChargePayments.length > 0 && <p className="font-semibold ml-2 mt-1">Cobro Cargos a Habitación:</p>}
                {roomChargePayments.map(m => <p key={m.id} className="flex justify-between ml-4"><span>{m.description}</span><span>${(m.amount||0).toFixed(2)}</span></p>)}
                 {receivablePayments.length > 0 && <p className="font-semibold ml-2 mt-1">Abonos a CxC:</p>}
                {receivablePayments.map(m => <p key={m.id} className="flex justify-between ml-4"><span>{m.description}</span><span>${(m.amount||0).toFixed(2)}</span></p>)}

                <hr className="border-dashed my-3"/><p className="font-bold">EGRESOS (Efectivo):</p>
                <p className="flex justify-between ml-2"><span>Gastos Generales:</span><span>-${(totals.expenses || 0).toFixed(2)}</span></p>
                <p className="flex justify-between ml-2"><span>Préstamos a Empleados:</span><span>-${(totals.payrollLoans || 0).toFixed(2)}</span></p>
                <p className="flex justify-between ml-2"><span>Comisiones Pagadas:</span><span>-${(totals.commissions || 0).toFixed(2)}</span></p>
                <p className="flex justify-between font-bold"><span>TOTAL EGRESOS:</span><span>-${(totals.totalCashOutcome || 0).toFixed(2)}</span></p>
                
                <hr className="border-dashed my-3"/><p className="font-bold">DESGLOSE (No Efectivo):</p>
                <p className="flex justify-between ml-2"><span>Cargos a Habitación:</span><span>${(totals.posChargesRoom || 0).toFixed(2)}</span></p>
                <p className="flex justify-between ml-2"><span>Cargos a CxC:</span><span>${(totals.posChargesReceivable || 0).toFixed(2)}</span></p>
                <p className="flex justify-between ml-2"><span>Cargos a Empleados:</span><span>${(totals.posChargesEmployee || 0).toFixed(2)}</span></p>
                
                <hr className="border-dashed my-3"/><p className="flex justify-between font-bold"><span>TOTAL ESPERADO (EFECTIVO):</span><span>${(expected_cash || 0).toFixed(2)}</span></p>
                {counted_cash !== undefined && difference !== undefined && (<><p className="flex justify-between"><span>TOTAL CONTADO (EFECTIVO):</span><span>${(counted_cash || 0).toFixed(2)}</span></p><p className="flex justify-between font-bold"><span>DIFERENCIA (EFECTIVO):</span><span className={difference < 0 ? 'text-red-500' : difference > 0 ? 'text-green-500' : ''}>${(difference || 0).toFixed(2)} {difference > 0 ? '(SOBRANTE)' : difference < 0 ? '(FALTANTE)' : ''}</span></p></>)}
                
                <hr className="border-dashed my-3"/><p className="font-bold">RESUMEN INVENTARIO:</p>
                <table className="w-full"><thead><tr><th align="left">Producto</th><th>Ini.</th><th>Sal.</th><th>Fin.</th></tr></thead><tbody>
                {inventory?.map(p => <tr key={p.id}><td>{p.name}</td><td align="center">{p.initial}</td><td align="center">{p.sold}</td><td align="center">{p.final}</td></tr>)}
                </tbody></table>
                {notes && <><hr className="border-dashed my-2"/><p className="font-bold">NOTAS:</p><p className="whitespace-pre-wrap">{notes}</p></>}
            </div>
            <div className="p-6 bg-gray-50 mt-auto flex justify-end gap-3 print-hidden"><Button variant="outline" onClick={onClose}>Cerrar</Button><Button onClick={handlePrint} className="btn-primary"><Printer className="w-4 h-4 mr-2"/>Imprimir</Button></div>
        </motion.div></div>);
    };
    
    const CashClosing = () => {
        const { user } = useAuth();
        const [registerState, setRegisterState] = useState(null);
        const [showOpenModal, setShowOpenModal] = useState(false);
        const [showCloseModal, setShowCloseModal] = useState(false);
        const [showReportModal, setShowReportModal] = useState({ show: false, data: null });
        const [history, setHistory] = useState([]);
        const [inventoryProducts, setInventoryProducts] = useState([]);
        
        const calculateTotals = (movements = []) => {
            const getSum = (type) => movements.filter(m => m.type === type).reduce((sum, m) => sum + (parseFloat(m.amount) || 0), 0);
            const incomeByMethod = movements.filter(m => m.method && m.amount > 0 && m.type !== 'Reservation Deposit').reduce((acc, m) => { acc[m.method] = (acc[m.method] || 0) + (parseFloat(m.amount) || 0); return acc; }, {});
            const totals = {
                roomSales: getSum('Room Payment'), posSales: getSum('POS Sale'), receivablePayments: getSum('Receivable Payment'), roomChargePayments: getSum('Room Charge Payment'),
                otherIncomes: getSum('income'), expenses: getSum('expense'), commissions: getSum('commission'),
                payrollLoans: getSum('payroll_loan'), posChargesRoom: getSum('POS Charge to Room'), posChargesReceivable: getSum('POS Charge to Receivable'),
                posChargesEmployee: getSum('POS Charge to Employee'), incomeByMethod,
            };
            totals.totalIncome = Object.values(incomeByMethod).reduce((sum, amount) => sum + amount, 0);
            totals.totalCashOutcome = totals.expenses + totals.commissions + totals.payrollLoans;
            const cashIn = incomeByMethod['Efectivo'] || 0;
            return { ...totals, cashIn, cashOut: totals.totalCashOutcome };
        };
    
        const loadData = useCallback(async () => {
            try {
                const storedState = JSON.parse(localStorage.getItem('pms_cash_register'));
                const allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
                if (storedState?.status === 'open') {
                    const currentShiftTransactions = allTransactions.filter(t => new Date(t.date) >= new Date(storedState.openTime));
                    setRegisterState({ ...storedState, movements: currentShiftTransactions });
                } else {
                    setRegisterState({ status: 'closed' });
                }
                
                const { data: historyData, error: historyError } = await supabase.from('cash_closing_history').select('*').order('close_time', { ascending: false });
                if(historyError) throw historyError;
                setHistory(historyData);

                const { data: productsData, error: productsError } = await supabase.from('inventory_products').select('*');
                if(productsError) throw productsError;
                setInventoryProducts(productsData);

            } catch (error) {
                console.error("Error loading data:", error);
                setRegisterState({ status: 'closed' }); setHistory([]);
            }
        }, []);
    
        useEffect(() => { loadData(); window.addEventListener('storage', loadData); return () => window.removeEventListener('storage', loadData); }, [loadData]);
    
        const handleOpenRegister = (initialAmount) => {
            const newState = { status: 'open', user: user.email, openTime: new Date().toISOString(), initialAmount: initialAmount, movements: [], initialInventory: inventoryProducts.map(p => ({id: p.id, name: p.name, stock: p.stock || 0})) };
            setRegisterState(newState);
            localStorage.setItem('pms_cash_register', JSON.stringify(newState));
            localStorage.setItem('pms_transactions_history', JSON.stringify([...JSON.parse(localStorage.getItem('pms_transactions_history') || '[]'), ...JSON.parse(localStorage.getItem('pms_transactions') || '[]')]));
            localStorage.setItem('pms_transactions', JSON.stringify([]));
            setShowOpenModal(false);
            toast({ title: 'Caja Abierta', description: `Turno iniciado con un fondo de $${initialAmount.toFixed(2)}.` });
        };
    
        const handleCloseRegister = async (countedTotals, notes) => {
            if (!registerState) return;
            const { initialAmount, movements, initialInventory } = registerState;
            const totals = calculateTotals(movements);
            
            const expectedCash = initialAmount + (totals.incomeByMethod['Efectivo'] || 0) - totals.totalCashOutcome;
            const countedCash = countedTotals['Efectivo'] || 0;
            
            const salesMovements = movements.filter(m => m.type === 'POS Sale' || m.type === 'POS Charge to Room' || m.type === 'POS Charge to Receivable' || m.type === 'POS Charge to Employee');
            const soldItems = salesMovements.flatMap(m => m.details?.items || []).reduce((acc, item) => { acc[item.id] = (acc[item.id] || 0) + item.qty; return acc; }, {});
            const inventoryReport = (initialInventory || []).map(p => { const sold = soldItems[p.id] || 0; return { id: p.id, name: p.name, initial: p.stock || 0, sold, final: (p.stock || 0) - sold }});
            
            const closingRecord = { 
                user_id: user.id, username: user.email, open_time: registerState.openTime, close_time: new Date().toISOString(), status: 'closed', initial_amount: initialAmount,
                counted_cash: countedCash, expected_cash: expectedCash, difference: countedCash - expectedCash, notes, totals, movements, inventory: inventoryReport 
            };
            
            const { data, error } = await supabase.from('cash_closing_history').insert(closingRecord).select();

            if(error) {
                toast({ title: 'Error al cerrar caja', variant: 'destructive' }); console.error(error); return;
            }

            const updatedHistory = [data[0], ...history]; 
            setHistory(updatedHistory);
            setRegisterState({ status: 'closed' }); localStorage.removeItem('pms_cash_register');
            setShowCloseModal(false); setShowReportModal({ show: true, data: { ...data[0], title: 'Reporte de Cierre (Z)' } });
            toast({ title: 'Caja Cerrada' });
        };
    
        const handleShowReportX = () => {
            if (!registerState || registerState.status !== 'open') return;
            const { initialAmount, movements, initialInventory, openTime, user: username } = registerState;
            const totals = calculateTotals(movements); const expectedCash = initialAmount + totals.cashIn - totals.cashOut;
            const salesMovements = movements.filter(m => m.type === 'POS Sale' || m.type === 'POS Charge to Room' || m.type === 'POS Charge to Receivable' || m.type === 'POS Charge to Employee');
            const soldItems = salesMovements.flatMap(m => m.details?.items || []).reduce((acc, item) => { acc[item.id] = (acc[item.id] || 0) + item.qty; return acc; }, {});
            const inventoryReport = (initialInventory || []).map(p => { const sold = soldItems[p.id] || 0; return { id: p.id, name: p.name, initial: p.stock || 0, sold, final: (p.stock || 0) - sold }});
            const reportData = { title: 'Reporte Parcial (X)', expected_cash: expectedCash, totals, movements, inventory: inventoryReport, initial_amount: initialAmount, open_time: openTime, username };
            setShowReportModal({ show: true, data: reportData });
        };

        const handleVoidTransaction = (transactionId) => {
            toast({ title: "Función no implementada", description: "La anulación de transacciones se implementará en una futura actualización." });
        };
    
        if (!registerState) return <div className="text-center p-10 font-bold">Cargando datos de caja...</div>;
    
        if (registerState.status === 'closed') {
            return (<div className="space-y-6"><div><h2 className="text-3xl font-bold text-gray-900">Cierre de Caja</h2><p className="text-gray-600 mt-1">La caja está cerrada. Inicia un nuevo turno para operar.</p></div><div className="text-center card py-20 bg-gray-50"><h3 className="text-2xl font-bold">Caja Cerrada</h3><p className="text-gray-500 mt-2 mb-6">Inicia un nuevo turno para registrar movimientos.</p><Button onClick={() => setShowOpenModal(true)} className="btn-primary shadow-lg"><LogIn className="w-4 h-4 mr-2"/>Abrir Caja</Button></div><AnimatePresence>{showOpenModal && <OpenRegisterModal onClose={() => setShowOpenModal(false)} onOpen={handleOpenRegister} />}</AnimatePresence>{showReportModal.show && <ReportModal reportData={showReportModal.data} onClose={() => setShowReportModal({show: false, data: null})} />}<div className="card"><h3 className="text-xl font-bold mb-4">Historial de Cierres (Z)</h3>{history.length > 0 ? (<div className="space-y-2 max-h-96 overflow-y-auto pr-2">{history.map((h) => (<div key={h.id} className="bg-gray-50 p-3 rounded-lg flex justify-between items-center hover:bg-gray-100 transition-colors"><div><p><strong>Usuario:</strong> {h.username}</p><p className="text-xs"><strong>Periodo:</strong> {new Date(h.open_time).toLocaleString()} - {h.close_time ? new Date(h.close_time).toLocaleString() : 'Abierto'}</p><p className={`font-bold ${h.difference < 0 ? 'text-red-500' : h.difference > 0 ? 'text-green-500' : 'text-gray-600'}`}>Descuadre: ${(h.difference || 0).toFixed(2)}</p></div><Button onClick={() => setShowReportModal({ show: true, data: { ...h, title: 'Reporte de Cierre (Z)' } })} variant="outline" size="sm">Ver Reporte</Button></div>))}</div>) : <p className="text-gray-500 text-center py-4">No hay cierres de caja registrados.</p>}</div></div>);
        }
        
        const { initialAmount, movements, user: username, openTime } = registerState; const totals = calculateTotals(movements); const expectedCash = initialAmount + totals.cashIn - totals.cashOut;
        const expectedByMethod = { ...totals.incomeByMethod };
        if(expectedByMethod['Efectivo'] || initialAmount > 0 || totals.totalCashOutcome > 0) {
            expectedByMethod['Efectivo'] = expectedCash;
        }

        const StatCard = ({ icon, title, value, colorClass }) => (<div className={`card ${colorClass}`}><div className="flex items-center space-x-3 mb-2">{icon}<p className="text-sm font-semibold">{title}</p></div><p className="text-2xl font-bold">${(value || 0).toFixed(2)}</p></div>);
    
        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-3xl font-bold text-gray-900">Control de Caja</h2><p className="text-gray-600 mt-1">Turno abierto por <strong>{username}</strong> desde {new Date(openTime).toLocaleTimeString()}</p></div><div className="flex items-center space-x-3"><Button onClick={handleShowReportX} variant="outline"><FileText className="w-4 h-4 mr-2"/>Reporte X (Ensayo)</Button><Button onClick={() => setShowCloseModal(true)} className="btn-danger"><LogOut className="w-4 h-4 mr-2"/>Cerrar Caja (Z)</Button></div></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"><StatCard icon={<DollarSign className="w-5 h-5"/>} title="Fondo Inicial" value={initialAmount} colorClass="bg-gray-100" /><StatCard icon={<Briefcase className="w-5 h-5 text-blue-700"/>} title="Ingresos en Efectivo" value={totals.cashIn} colorClass="bg-blue-50 text-blue-800" /><StatCard icon={<Briefcase className="w-5 h-5 text-red-700"/>} title="Egresos en Efectivo" value={totals.cashOut} colorClass="bg-red-50 text-red-800" /><StatCard icon={<Archive className="w-5 h-5 text-green-700"/>} title="Efectivo Esperado" value={expectedCash} colorClass="bg-green-100 text-green-900" /></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 card"><h3 className="text-xl font-bold mb-4">Movimientos del Turno</h3><div className="space-y-2 max-h-96 overflow-y-auto pr-2">{movements.length === 0 ? <p className="text-gray-500 text-center py-8">No hay movimientos.</p> : movements.slice().reverse().map(m => { const isOutcome = ['expense', 'commission', 'payroll_loan'].includes(m.type); const amount = parseFloat(m.amount) || 0; return (<div key={m.id} className={`p-3 rounded-lg flex justify-between items-center ${isOutcome ? 'bg-red-50' : 'bg-green-50'}`}><div><p className="font-medium">{m.description}</p><p className="text-xs text-gray-500">{new Date(m.date).toLocaleTimeString()} - {m.user}</p></div><div className="flex items-center gap-2"><p className={`font-bold ${isOutcome ? 'text-red-700' : 'text-green-700'}`}>{isOutcome ? '-' : '+'}${amount.toFixed(2)}</p><Button onClick={() => handleVoidTransaction(m.id)} variant="ghost" size="icon" className="h-7 w-7 text-gray-500 hover:bg-gray-200"><RotateCcw className="w-4 h-4"/></Button></div></div>)})}</div></div>
                <div className="card"><h3 className="text-xl font-bold mb-4">Resumen de Ingresos</h3><div className="space-y-3">{Object.entries(totals.incomeByMethod).map(([method, amount]) => (<div key={method} className="flex justify-between items-center"><div className="flex items-center gap-2"><CreditCard className="w-4 h-4 text-gray-600"/><span>{method}</span></div><span className="font-bold">${(amount || 0).toFixed(2)}</span></div>))}<div className="flex justify-between items-center border-t pt-2 mt-2 font-bold text-lg"><span>Total Ingresos:</span><span>${(totals.totalIncome || 0).toFixed(2)}</span></div></div></div>
            </div>
            <AnimatePresence>{showCloseModal && <CloseRegisterModal expectedTotals={expectedByMethod} onClose={() => setShowCloseModal(false)} onCloseRegister={handleCloseRegister} />}{showReportModal.show && <ReportModal reportData={showReportModal.data} onClose={() => setShowReportModal({show: false, data: null})} />}</AnimatePresence>
          </div>
        );
    };
    
    export default CashClosing;
