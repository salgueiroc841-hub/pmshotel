
import React, { useState, useEffect } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Plus, Search, FileText, Download, X, CheckCircle, Printer } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    
    const InvoiceFormModal = ({ onClose, onSave }) => {
        const [formData, setFormData] = useState({ clientName: '', amount: 0, details: '' });
    
        const handleSubmit = (e) => {
            e.preventDefault();
            onSave(formData);
        };
    
        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="bg-white rounded-xl max-w-lg w-full">
                    <div className="p-6 border-b flex justify-between items-center"><h3 className="text-xl font-bold">Nueva Factura</h3><Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button></div>
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Cliente</label><input type="text" value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})} className="input-field" required /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Monto</label><input type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: parseFloat(e.target.value)})} className="input-field" required /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Detalles</label><textarea value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})} className="input-field" rows="3"></textarea></div>
                        <div className="pt-4 border-t flex justify-end gap-3"><Button type="button" variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" className="btn-primary">Generar Factura</Button></div>
                    </form>
                </motion.div>
            </div>
        );
    };
    
    const InvoiceViewModal = ({ invoice, onClose }) => {
        if (!invoice) return null;
    
        const handlePrint = () => {
            const printContents = document.getElementById("invoice-printable-area").innerHTML;
            const originalContents = document.body.innerHTML;
            document.body.innerHTML = `<div class="print-container">${printContents}</div>`;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload();
        };
    
        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
                    <div className="p-6 border-b flex justify-between items-center print-hidden">
                        <h3 className="text-xl font-bold">Factura {invoice.invoiceNumber}</h3>
                        <Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button>
                    </div>
                    <div id="invoice-printable-area" className="p-8 overflow-y-auto">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-800">FACTURA</h1>
                                <p className="text-gray-500">No. {invoice.invoiceNumber}</p>
                            </div>
                            <div className="text-right">
                                <h2 className="text-xl font-bold">Hotel Paradise</h2>
                                <p className="text-sm text-gray-600">Av. Principal 123</p>
                                <p className="text-sm text-gray-600">info@hotelparadise.com</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8 mb-8">
                            <div>
                                <p className="text-sm text-gray-500">FACTURAR A</p>
                                <p className="font-semibold">{invoice.clientName}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500">Fecha de Factura</p>
                                <p className="font-semibold">{new Date(invoice.date).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <table className="w-full mb-8">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="p-3 text-left font-semibold text-sm">Descripción</th>
                                    <th className="p-3 text-right font-semibold text-sm">Monto</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td className="p-3 border-b">{invoice.details || 'Servicios de hospedaje'}</td>
                                    <td className="p-3 border-b text-right font-mono">${invoice.amount.toFixed(2)}</td>
                                </tr>
                            </tbody>
                        </table>
                        <div className="text-right">
                            <p className="text-gray-600 text-lg">Total</p>
                            <p className="text-3xl font-bold text-gray-800">${invoice.amount.toFixed(2)}</p>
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
    
    const Invoicing = () => {
      const [invoices, setInvoices] = useState([]);
      const [searchTerm, setSearchTerm] = useState('');
      const [isFormModalOpen, setIsFormModalOpen] = useState(false);
      const [viewingInvoice, setViewingInvoice] = useState(null);
    
      useEffect(() => {
        const storedInvoices = localStorage.getItem('pms_invoices');
        if (storedInvoices) {
          setInvoices(JSON.parse(storedInvoices));
        } else {
          const initialInvoices = [
              { id: 1, invoiceNumber: 'INV-2024-001', clientName: 'Juan Pérez', date: '2024-11-10', amount: 240, status: 'paid', realized: true, details: 'Estancia 3 noches' }, 
              { id: 2, invoiceNumber: 'INV-2024-002', clientName: 'María García', date: '2024-11-12', amount: 480, status: 'pending', realized: false, details: 'Estancia 4 noches + servicios' }
          ];
          setInvoices(initialInvoices);
          localStorage.setItem('pms_invoices', JSON.stringify(initialInvoices));
        }
      }, []);
    
      const handleSaveInvoice = (invoiceData) => {
        const newInvoice = {
            ...invoiceData,
            id: Date.now(),
            invoiceNumber: `INV-${Date.now().toString().slice(-5)}`,
            date: new Date().toISOString().split('T')[0],
            status: 'pending',
            realized: false
        };
        const updatedInvoices = [...invoices, newInvoice];
        setInvoices(updatedInvoices);
        localStorage.setItem('pms_invoices', JSON.stringify(updatedInvoices));
        toast({ title: "Factura Generada", description: `La factura ${newInvoice.invoiceNumber} ha sido creada.` });
        setIsFormModalOpen(false);
      };
    
      const toggleRealized = (invoiceId) => {
          const updatedInvoices = invoices.map(inv => 
              inv.id === invoiceId ? { ...inv, realized: !inv.realized } : inv
          );
          setInvoices(updatedInvoices);
          localStorage.setItem('pms_invoices', JSON.stringify(updatedInvoices));
          const targetInvoice = updatedInvoices.find(inv => inv.id === invoiceId);
          toast({ title: `Factura ${targetInvoice.realized ? 'Marcada como Realizada' : 'Marcada como No Realizada'}` });
      };
      
      const handleViewInvoice = (invoice) => setViewingInvoice(invoice);
      const getStatusInfo = (status) => ({ 'paid': { label: 'Pagada', color: 'badge-success' }, 'pending': { label: 'Pendiente', color: 'badge-warning' }, 'cancelled': { label: 'Anulada', color: 'badge-danger' } }[status] || { label: status, color: 'badge-info' });
      const filteredInvoices = invoices.filter(inv => inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) || inv.clientName.toLowerCase().includes(searchTerm.toLowerCase()));
    
      return (
        <>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div><h2 className="text-3xl font-bold text-gray-900">Facturación</h2><p className="text-gray-600 mt-1">Gestiona facturas y comprobantes</p></div>
            <Button onClick={() => setIsFormModalOpen(true)} className="btn-primary flex items-center space-x-2"><Plus className="w-4 h-4" /><span>Nueva Factura</span></Button>
          </div>
    
          <div className="card">
            <div className="relative mb-6"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" placeholder="Buscar por número o cliente..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10" /></div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="border-b"><th className="th-cell">Número</th><th className="th-cell">Cliente</th><th className="th-cell">Fecha</th><th className="th-cell text-right">Monto</th><th className="th-cell text-center">Estado Pago</th><th className="th-cell text-center">Realizada</th><th className="th-cell text-center">Acciones</th></tr></thead>
                <tbody>
                  {filteredInvoices.map((invoice) => {
                    const statusInfo = getStatusInfo(invoice.status);
                    return (
                      <motion.tr key={invoice.id} whileHover={{ backgroundColor: '#F9FAFB' }} className="border-b border-gray-100">
                        <td className="td-cell"><div className="flex items-center space-x-2"><FileText className="w-4 h-4 text-[#0057B7]" /><span className="font-mono text-sm font-medium">{invoice.invoiceNumber}</span></div></td>
                        <td className="td-cell">{invoice.clientName}</td><td className="td-cell text-sm">{new Date(invoice.date).toLocaleDateString()}</td>
                        <td className="td-cell text-right font-bold">${invoice.amount.toLocaleString('en-US',{minimumFractionDigits: 2})}</td>
                        <td className="td-cell text-center"><span className={`badge ${statusInfo.color}`}>{statusInfo.label}</span></td>
                        <td className="td-cell text-center">
                            <button onClick={() => toggleRealized(invoice.id)} className={`p-1.5 rounded-full ${invoice.realized ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                                <CheckCircle className="w-5 h-5" />
                            </button>
                        </td>
                        <td className="td-cell text-center"><Button onClick={() => handleViewInvoice(invoice)} variant="ghost" size="icon"><Download className="w-4 h-4" /></Button></td>
                      </motion.tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <AnimatePresence>
            {isFormModalOpen && <InvoiceFormModal onClose={() => setIsFormModalOpen(false)} onSave={handleSaveInvoice} />}
            {viewingInvoice && <InvoiceViewModal invoice={viewingInvoice} onClose={() => setViewingInvoice(null)} />}
        </AnimatePresence>
        </>
      );
    };
    
    export default Invoicing;
