
        import React, { useState, useEffect, useCallback } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Plus, Search, AlertTriangle, Upload, BarChart, X, Printer, ArrowDown, ArrowUp, PackagePlus } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import { supabase } from '@/lib/customSupabaseClient';
    import AddProductModal from '@/components/pos/AddProductModal';

    const AddStockModal = ({ product, onClose, onSave }) => {
        const [quantity, setQuantity] = useState('');
        const [notes, setNotes] = useState('Compra de producto');

        const handleSubmit = (e) => {
            e.preventDefault();
            const qty = parseInt(quantity, 10);
            if(isNaN(qty) || qty <= 0) {
                toast({ title: "Cantidad inválida", variant: "destructive" });
                return;
            }
            onSave(product.id, qty, notes);
        };

        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 border-b"><h3 className="text-xl font-bold">Añadir Stock: {product.name}</h3></div>
                        <div className="p-6 space-y-4">
                            <div><label className="label-form">Cantidad a Añadir</label><input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} className="input-field" required autoFocus /></div>
                            <div><label className="label-form">Notas (Ej: Factura #123)</label><input type="text" value={notes} onChange={e => setNotes(e.target.value)} className="input-field" /></div>
                        </div>
                        <div className="p-6 bg-gray-50 flex justify-end gap-3"><Button type="button" variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" className="btn-primary">Añadir al Inventario</Button></div>
                    </form>
                </motion.div>
            </div>
        );
    };

    const Inventory = () => {
      const [products, setProducts] = useState([]);
      const [searchTerm, setSearchTerm] = useState('');
      const [showUpdateStock, setShowUpdateStock] = useState(false);
      const [showDailyReport, setShowDailyReport] = useState(false);
      const [stockUpdates, setStockUpdates] = useState({});
      const [showAddStockModal, setShowAddStockModal] = useState(false);
      const [showAddProductModal, setShowAddProductModal] = useState(false);
      const [selectedProduct, setSelectedProduct] = useState(null);
      const [loading, setLoading] = useState(true);

      const fetchProducts = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase.from('inventory_products').select('*').order('name');
        if (error) {
            toast({ title: "Error", description: "No se pudo cargar el inventario.", variant: "destructive" });
        } else {
            setProducts(data);
            const initialStock = data.reduce((acc, p) => ({ ...acc, [p.id]: p.stock }), {});
            setStockUpdates(initialStock);
        }
        setLoading(false);
      }, []);

      useEffect(() => {
        fetchProducts();
      }, [fetchProducts]);
      
      const handleAddStock = async (productId, quantity, notes) => {
        const product = products.find(p => p.id === productId);
        const newStock = (product.stock || 0) + quantity;

        const { error: updateError } = await supabase.from('inventory_products').update({ stock: newStock }).eq('id', productId);
        if (updateError) {
            toast({ title: "Error", description: "No se pudo actualizar el stock.", variant: "destructive" });
            return;
        }

        const { error: movementError } = await supabase.from('inventory_movements').insert({ product_id: productId, type: 'purchase', quantity, notes });
        if (movementError) {
            toast({ title: "Error", description: "No se pudo registrar el movimiento.", variant: "destructive" });
        }

        toast({ title: "Stock Actualizado", description: `Se añadieron ${quantity} unidades a ${product.name}.` });
        setShowAddStockModal(false);
        fetchProducts(); // Refresh data
      };
    
      const handleSaveProduct = async (productData) => {
        const { data, error } = await supabase.from('inventory_products').insert({ ...productData, stock: 0, reorder_level: 10 }).select();
        if (error) {
            toast({ title: "Error", description: `No se pudo agregar el producto: ${error.message}`, variant: "destructive" });
        } else {
            setProducts(prev => [...prev, data[0]]);
            toast({ title: "Producto Agregado", description: `${productData.name} ya está disponible para la venta.` });
            setShowAddProductModal(false);
        }
      };

      const handlePrintReport = () => { toast({ title: "Imprimiendo Reporte" }); window.print(); };
    
      const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase())));
      const lowStockProducts = products.filter(p => p.stock <= p.reorder_level);
    
      return (
        <>
        <div className="space-y-6 print-container">
          <div className="flex items-center justify-between print-hidden">
            <div><h2 className="text-3xl font-bold text-gray-900">Inventario</h2><p className="text-gray-600 mt-1">Gestiona productos y existencias</p></div>
            <div className="flex items-center space-x-3">
              <Button onClick={() => setShowDailyReport(true)} variant="outline"><BarChart className="w-4 h-4 mr-2" />Reporte del Día</Button>
              <Button onClick={() => setShowAddProductModal(true)} className="btn-primary"><Plus className="w-4 h-4 mr-2" />Nuevo Producto</Button>
            </div>
          </div>
    
          {lowStockProducts.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 print-hidden">
              <div className="flex items-start space-x-3"><AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" /><div><h3 className="font-bold text-yellow-900">Alerta de Stock Bajo</h3><p className="text-sm text-yellow-800 mt-1">{lowStockProducts.length} producto(s) necesitan reabastecimiento</p></div></div>
            </div>
          )}
    
          <div className="card">
            <div className="relative mb-6 print-hidden"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" placeholder="Buscar por nombre o SKU..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10" /></div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="border-b"><th className="th-cell">SKU</th><th className="th-cell">Producto</th><th className="th-cell text-right">Stock Actual</th><th className="th-cell text-right">Nivel Mín.</th><th className="th-cell text-center print-hidden">Estado</th><th className="th-cell text-center print-hidden">Acciones</th></tr></thead>
                <tbody>
                  {loading && <tr><td colSpan="6" className="text-center p-8">Cargando...</td></tr>}
                  {!loading && filteredProducts.map((product) => (
                    <motion.tr key={product.id} whileHover={{ backgroundColor: '#F9FAFB' }} className="border-b border-gray-100">
                      <td className="td-cell font-mono text-sm">{product.sku}</td><td className="td-cell font-medium">{product.name}</td>
                      <td className="td-cell text-right"><span className={`font-bold ${product.stock <= product.reorder_level ? 'text-red-600' : ''}`}>{product.stock}</span></td>
                      <td className="td-cell text-right">{product.reorder_level}</td>
                      <td className="td-cell text-center print-hidden">{product.stock <= product.reorder_level ? (<span className="badge badge-danger">Stock Bajo</span>) : (<span className="badge badge-success">OK</span>)}</td>
                      <td className="td-cell text-center print-hidden">
                        <Button variant="outline" size="sm" onClick={() => { setSelectedProduct(product); setShowAddStockModal(true); }}><PackagePlus className="w-4 h-4 mr-2"/>Añadir Stock</Button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <AnimatePresence>
          {showDailyReport && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowDailyReport(false)}>
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-white rounded-xl shadow-2xl max-w-3xl w-full">
                    <div className="p-6 border-b flex justify-between items-center print-hidden"><h3 className="text-xl font-bold">Reporte de Salidas del Día</h3><div><Button onClick={handlePrintReport} variant="outline" className="mr-2"><Printer className="w-4 h-4 mr-2"/>Imprimir</Button><Button onClick={() => setShowDailyReport(false)} variant="ghost" size="icon"><X className="w-5 h-5"/></Button></div></div>
                    <div className="p-6 max-h-[70vh] overflow-y-auto" id="print-section">
                        <style>{`@media print { body * { visibility: hidden; } #print-section, #print-section * { visibility: visible; } #print-section { position: absolute; left: 0; top: 0; width: 100%; } }`}</style>
                        <h4 className="text-lg font-bold mb-4 text-center">Reporte de Inventario - {new Date().toLocaleDateString()}</h4>
                        <p className="text-center text-gray-600 mb-4">Esta es una función de demostración. La data de ventas no está conectada aún.</p>
                        <table className="w-full">
                            <thead><tr className="border-b"><th className="th-cell">Producto</th><th className="th-cell text-right">Inv. Inicial</th><th className="th-cell text-right">Salidas Sistema</th><th className="th-cell text-right">Inv. Final Teórico</th><th className="th-cell text-right">Inv. Final Físico</th><th className="th-cell text-right">Diferencia</th></tr></thead>
                            <tbody>
                                {products.map(p => {
                                    const sales = 0; // Placeholder
                                    const initialStock = (p.stock || 0) + sales;
                                    const theoreticalStock = (p.stock || 0);
                                    const difference = p.stock - theoreticalStock;
                                    return (
                                        <tr key={p.id} className="border-b">
                                            <td className="td-cell">{p.name}</td>
                                            <td className="td-cell text-right">{initialStock}</td>
                                            <td className="td-cell text-right font-bold text-red-600">{sales}</td>
                                            <td className="td-cell text-right">{theoreticalStock}</td>
                                            <td className="td-cell text-right font-bold">{p.stock}</td>
                                            <td className={`td-cell text-right font-bold ${difference > 0 ? 'text-green-600' : difference < 0 ? 'text-red-600' : ''}`}>
                                                {difference > 0 ? <ArrowUp size={16} className="inline"/> : difference < 0 ? <ArrowDown size={16} className="inline"/> : ''} {Math.abs(difference)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </div>
          )}
          {showAddStockModal && selectedProduct && <AddStockModal product={selectedProduct} onClose={() => setShowAddStockModal(false)} onSave={handleAddStock} />}
          {showAddProductModal && <AddProductModal onClose={() => setShowAddProductModal(false)} onSave={handleSaveProduct} />}
        </AnimatePresence>
        </>
      );
    };
    
    export default Inventory;
      