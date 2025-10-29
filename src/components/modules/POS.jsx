
import React, { useState, useEffect, useCallback } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Search, Plus, Minus, Trash2, Printer, CreditCard, User, Hotel, Settings, X, Package, DollarSign, Briefcase } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    import ChargeToRoomModal from '@/components/pos/ChargeToRoomModal';
    import AddProductModal from '@/components/pos/AddProductModal';
    import ChargeToEmployeeModal from '@/components/pos/ChargeToEmployeeModal';
    import POSSettingsModal from '@/components/pos/POSSettingsModal';
    import ChargeToReceivableModal from '@/components/pos/ChargeToReceivableModal';
    import { supabase } from '@/lib/customSupabaseClient';
    import { useAuth } from '@/contexts/SupabaseAuthContext';
    
    const POS = () => {
      const { user } = useAuth();
      const [cart, setCart] = useState([]);
      const [searchTerm, setSearchTerm] = useState('');
      const [showChargeModal, setShowChargeModal] = useState(false);
      const [showAddProductModal, setShowAddProduct] = useState(false);
      const [showChargeToEmployeeModal, setShowChargeToEmployeeModal] = useState(false);
      const [showChargeToReceivableModal, setShowChargeToReceivableModal] = useState(false);
      const [showSettingsModal, setShowSettingsModal] = useState(false);
      const [products, setProducts] = useState([]);
      const [paymentMethods, setPaymentMethods] = useState(['Efectivo', 'Tarjeta']);
    
      const loadData = useCallback(async () => {
          const { data: productsData, error: productsError } = await supabase.from('inventory_products').select('*');
          if (productsError) toast({ title: "Error", description: "No se pudieron cargar los productos.", variant: "destructive" });
          else setProducts(productsData);

          const storedMethods = JSON.parse(localStorage.getItem('pms_payment_methods') || '[]');
          if(storedMethods.length > 0) setPaymentMethods(storedMethods);
      }, []);
    
      useEffect(() => {
          loadData();
          window.addEventListener('storage', loadData);
          return () => window.removeEventListener('storage', loadData);
      }, [loadData]);
    
      const handleSaveProduct = async (productData) => {
        const { data, error } = await supabase.from('inventory_products').insert({ ...productData, stock: 0, reorder_level: 10 }).select();
        if (error) {
            toast({ title: "Error", description: "No se pudo agregar el producto.", variant: "destructive" });
        } else {
            setProducts(prev => [...prev, data[0]]);
            toast({ title: "Producto Agregado", description: `${productData.name} ya está disponible para la venta.` });
            setShowAddProduct(false);
        }
      };
    
      const addToCart = (product) => {
        if (product.stock <= 0) {
            toast({ title: "Sin Stock", description: `El producto ${product.name} no tiene existencias.`, variant: "destructive" });
            return;
        }
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                if (existing.qty >= product.stock) {
                    toast({ title: "Stock Máximo", description: `No hay más stock disponible para ${product.name}.`, variant: "destructive" });
                    return prev;
                }
                return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
            }
            return [...prev, { ...product, qty: 1 }];
        });
      };
    
      const updateQty = (productId, delta) => {
        const product = products.find(p => p.id === productId);
        setCart(cart.map(item => {
            if (item.id === productId) {
                const newQty = item.qty + delta;
                if (newQty > product.stock) {
                    toast({ title: "Stock Máximo", description: `No hay más stock disponible para ${product.name}.`, variant: "destructive" });
                    return item;
                }
                return { ...item, qty: Math.max(0, newQty) };
            }
            return item;
        }).filter(item => item.qty > 0));
      };

      const removeFromCart = (productId) => setCart(cart.filter(item => item.id !== productId));
      const getTotal = () => cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    
      const processSale = async (type, method, details) => {
        if (cart.length === 0) { toast({ title: "Carrito vacío", variant: "destructive" }); return; }
        const total = getTotal();

        const { error: stockUpdateError } = await Promise.all(cart.map(item => 
            supabase.rpc('decrease_stock', { product_id: item.id, quantity_sold: item.qty })
        ));

        if (stockUpdateError) {
            toast({ title: "Error de Stock", description: "No se pudo actualizar el inventario.", variant: "destructive" });
            console.error(stockUpdateError);
            return;
        }

        let allTransactions = JSON.parse(localStorage.getItem('pms_transactions') || '[]');
        allTransactions.push({ id: `sale_${Date.now()}`, type, description: details.description, amount: total, method, date: new Date().toISOString(), user: user.email, details: { items: cart, ...details.meta } });
        localStorage.setItem('pms_transactions', JSON.stringify(allTransactions));
        window.dispatchEvent(new Event('storage'));
        
        toast({ title: "Venta procesada", description: `Total: $${total.toFixed(2)}` });
        setCart([]);
        loadData(); // Recargar productos para actualizar stock visual
      };

      const handleCheckout = (paymentMethod) => {
        processSale('POS Sale', paymentMethod, { description: `Venta POS (${paymentMethod})` });
      };
    
      const processChargeToRoom = async (roomNumber) => {
        const newCharges = cart.map(item => ({ room_id: roomNumber, description: `POS: ${item.name} (x${item.qty})`, total: item.price * item.qty, user_id: user.id, status: 'pending', date_time: new Date().toISOString() }));
        const { error } = await supabase.from('room_charges').insert(newCharges);
        if (error) { toast({ title: "Error", description: "No se pudo realizar el cargo a la habitación.", variant: "destructive" }); return; }
        
        await processSale('POS Charge to Room', 'Cargo Habitación', { description: `Cargo a Hab. #${roomNumber}`, meta: { roomNumber } });
        setShowChargeModal(false);
      };
    
      const handleChargeToRoom = () => { if (cart.length > 0) setShowChargeModal(true); else toast({ title: "Carrito vacío", variant: "destructive" }); };
      const handleChargeToReceivable = () => { if (cart.length > 0) setShowChargeToReceivableModal(true); else toast({ title: "Carrito vacío", variant: "destructive" }); };
    
      const processChargeToReceivable = async (accountId, clientName) => {
        const total = getTotal();
        const { data: account, error: fetchError } = await supabase.from('accounts_receivable').select('total_amount, balance, charges').eq('id', accountId).single();
        if (fetchError) { toast({ title: "Error", description: "No se pudo encontrar la cuenta.", variant: "destructive" }); return; }

        const chargeDescription = `Consumo POS: ${cart.map(item => `${item.name} (x${item.qty})`).join(', ')}`;
        const newCharge = { id: Date.now(), date: new Date().toISOString(), description: chargeDescription, amount: total };
        const updatedCharges = [...(account.charges || []), newCharge];
        const newTotalAmount = account.total_amount + total;
        const newBalance = account.balance + total;

        const { error: updateError } = await supabase.from('accounts_receivable').update({ total_amount: newTotalAmount, balance: newBalance, charges: updatedCharges }).eq('id', accountId);
        if (updateError) { toast({ title: "Error", description: "No se pudo actualizar la cuenta.", variant: "destructive" }); return; }

        await processSale('POS Charge to Receivable', 'Cuenta por Cobrar', { description: `Cargo a CxC: ${clientName}`, meta: { accountId } });
        setShowChargeToReceivableModal(false);
      };
    
      const handlePrintComanda = () => { if (cart.length > 0) toast({ title: "Imprimiendo Comanda" }); else toast({ title: "Carrito vacío", variant: "destructive" }); };
      const handleChargeToEmployee = () => { if (cart.length > 0) setShowChargeToEmployeeModal(true); else toast({ title: "Carrito vacío", variant: "destructive" }); };

      const processChargeToEmployee = async (employeeId, employeeName) => {
        const total = getTotal();
        const { error } = await supabase.from('payroll_movements').insert({ employee_id: employeeId, type: 'consumption', amount: total, description: 'Consumo POS' });
        if (error) { toast({ title: "Error", description: "No se pudo registrar el cargo al empleado.", variant: "destructive" }); return; }
        
        await processSale('POS Charge to Employee', 'Cargo Empleado', { description: `Cargo a Empleado: ${employeeName}`, meta: { employeeId } });
        setShowChargeToEmployeeModal(false);
      };
    
      return (
        <>
          <div className="flex items-center justify-between"><div><h2 className="text-3xl font-bold text-gray-900">Punto de Venta</h2><p className="text-gray-600 mt-1">Sistema de ventas rápido e integrado</p></div><div className="flex items-center gap-2"><Button onClick={() => setShowAddProduct(true)} variant="outline"><Package className="w-4 h-4 mr-2"/>Agregar Producto</Button><Button onClick={() => setShowSettingsModal(true)} variant="outline"><Settings className="w-4 h-4 mr-2"/>Configuración</Button></div></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2 card"><div className="relative mb-6"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" /><input type="text" placeholder="Buscar productos..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input-field pl-10" /></div><div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).map((p) => <motion.button key={p.id} whileHover={{ y: -5 }} whileTap={{ scale: 0.95 }} onClick={() => addToCart(p)} className="bg-white border rounded-xl p-4 text-center shadow-sm hover:shadow-lg transition-all relative"><h3 className="font-bold">{p.name}</h3><p className="text-lg font-bold text-[#0057B7]">${p.price.toFixed(2)}</p><span className={`absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded-full ${p.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{p.stock}</span></motion.button>)}</div></div>
            <div className="card h-fit sticky top-6">{cart.length === 0 ? <div className="text-center py-12 text-gray-500"><p>Carrito vacío</p></div> : <>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Carrito de Venta</h3>
                <div className="space-y-3 mb-6 max-h-96 overflow-y-auto pr-2">{cart.map((item) => (<div key={item.id} className="bg-gray-50 rounded-lg p-3"><div className="flex justify-between"><h4 className="font-medium text-gray-900 flex-1">{item.name}</h4><button onClick={() => removeFromCart(item.id)} className="p-1"><Trash2 className="w-4 h-4 text-red-500" /></button></div><div className="flex items-center justify-between mt-2"><div className="flex items-center"><Button onClick={() => updateQty(item.id, -1)} size="icon" variant="ghost" className="h-7 w-7"><Minus className="w-4"/></Button><span className="w-10 text-center font-bold">{item.qty}</span><Button onClick={() => updateQty(item.id, 1)} size="icon" variant="ghost" className="h-7 w-7"><Plus className="w-4"/></Button></div><p className="font-bold text-gray-800">${(item.price * item.qty).toFixed(2)}</p></div></div>))}</div>
                <div className="border-t pt-4 mb-4"><div className="flex justify-between text-2xl font-bold"><span>Total:</span><span className="text-[#0057B7]">${getTotal().toFixed(2)}</span></div></div>
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">{paymentMethods.slice(0, 2).map(method => (<Button key={method} onClick={() => handleCheckout(method)} className="btn-primary h-12">{method === 'Efectivo' ? <DollarSign className="w-5 h-5 mr-2" /> : <CreditCard className="w-5 h-5 mr-2" />}{method}</Button>))}<div className="col-span-2 grid grid-cols-3 gap-2">{paymentMethods.slice(2).map(method => (<Button key={method} onClick={() => handleCheckout(method)} className="btn-primary h-12">{method}</Button>))}</div></div>
                  <div className="grid grid-cols-3 gap-2"><Button onClick={handleChargeToRoom} variant="outline" className="h-12"><Hotel className="w-5 h-5 mr-2" />A Hab.</Button><Button onClick={handleChargeToEmployee} variant="outline" className="h-12"><Briefcase className="w-5 h-5 mr-2" />A Empleado</Button><Button onClick={handleChargeToReceivable} variant="outline" className="h-12"><User className="w-5 h-5 mr-2" />A CxC</Button></div>
                  <div className="grid grid-cols-1 gap-2"><Button onClick={handlePrintComanda} variant="outline" className="w-full h-12"><Printer className="w-5 h-5 mr-2" />Comanda</Button></div>
                </div>
              </>}</div>
          </div>
          <AnimatePresence>{showChargeModal && <ChargeToRoomModal onClose={() => setShowChargeModal(false)} onConfirm={processChargeToRoom} />}{showAddProductModal && <AddProductModal onClose={() => setShowAddProduct(false)} onSave={handleSaveProduct} />}{showChargeToEmployeeModal && <ChargeToEmployeeModal onClose={() => setShowChargeToEmployeeModal(false)} onConfirm={processChargeToEmployee} />}{showChargeToReceivableModal && <ChargeToReceivableModal onClose={() => setShowChargeToReceivableModal(false)} onConfirm={processChargeToReceivable} />}{showSettingsModal && <POSSettingsModal onClose={() => setShowSettingsModal(false)} products={products} setProducts={setProducts} paymentMethods={paymentMethods} setPaymentMethods={setPaymentMethods} />}</AnimatePresence>
        </>
      );
    };
    
    export default POS;
