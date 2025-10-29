import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  AlertCircle,
  Hotel,
  ShoppingCart,
  FileText,
  Calendar
} from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const Dashboard = () => {
  const [kpis, setKpis] = useState({
    occupancy: 78.5,
    todayRevenue: 12450,
    monthRevenue: 345600,
    posRevenue: 8900,
    roomRevenue: 3550,
    pendingInvoices: 15,
    payrollAmount: 45000,
    alerts: 3
  });

  const [recentActivity, setRecentActivity] = useState([
    { id: 1, type: 'check-in', room: '301', guest: 'Juan Pérez', time: '10:30 AM' },
    { id: 2, type: 'sale', amount: 450, location: 'Restaurant', time: '11:15 AM' },
    { id: 3, type: 'reservation', room: '205', guest: 'María García', time: '12:00 PM' },
    { id: 4, type: 'check-out', room: '102', guest: 'Carlos López', time: '12:30 PM' }
  ]);

  useEffect(() => {
    const storedKpis = localStorage.getItem('pms_kpis');
    if (storedKpis) {
      setKpis(JSON.parse(storedKpis));
    }
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <motion.div
      whileHover={{ y: -4, shadow: 'lg' }}
      className="card"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
          {trend && (
            <p className="text-sm text-green-600 mt-2 flex items-center">
              <TrendingUp className="w-4 h-4 mr-1" />
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-600 mt-1">Resumen general del hotel</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4" />
          <span>{new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Ocupación"
          value={`${kpis.occupancy}%`}
          icon={Hotel}
          color="bg-[#0057B7]"
          trend="+5.2% vs ayer"
        />
        <StatCard
          title="Ingresos Hoy"
          value={`$${kpis.todayRevenue.toLocaleString()}`}
          icon={DollarSign}
          color="bg-green-500"
          trend="+12.5% vs ayer"
        />
        <StatCard
          title="Ingresos Mes"
          value={`$${kpis.monthRevenue.toLocaleString()}`}
          icon={TrendingUp}
          color="bg-purple-500"
          trend="+8.3% vs mes anterior"
        />
        <StatCard
          title="Alertas"
          value={kpis.alerts}
          icon={AlertCircle}
          color="bg-[#D32F2F]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Ventas por Centro</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-[#0057B7] rounded-lg">
                  <Hotel className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Habitaciones</p>
                  <p className="text-sm text-gray-600">Hoy</p>
                </div>
              </div>
              <p className="text-xl font-bold text-gray-900">${kpis.roomRevenue.toLocaleString()}</p>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-500 rounded-lg">
                  <ShoppingCart className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">POS / Restaurant</p>
                  <p className="text-sm text-gray-600">Hoy</p>
                </div>
              </div>
              <p className="text-xl font-bold text-gray-900">${kpis.posRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Actividad Reciente</h3>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.type === 'check-in' ? 'bg-green-500' :
                    activity.type === 'check-out' ? 'bg-blue-500' :
                    activity.type === 'sale' ? 'bg-purple-500' :
                    'bg-[#0057B7]'
                  }`}></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {activity.type === 'check-in' && `Check-in: ${activity.guest} - Hab. ${activity.room}`}
                      {activity.type === 'check-out' && `Check-out: ${activity.guest} - Hab. ${activity.room}`}
                      {activity.type === 'sale' && `Venta: $${activity.amount} - ${activity.location}`}
                      {activity.type === 'reservation' && `Reserva: ${activity.guest} - Hab. ${activity.room}`}
                    </p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Facturas Pendientes</h3>
            <FileText className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-3xl font-bold text-[#D32F2F]">{kpis.pendingInvoices}</p>
          <p className="text-sm text-gray-600 mt-2">Requieren atención</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Nómina del Periodo</h3>
            <Users className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-3xl font-bold text-gray-900">${kpis.payrollAmount.toLocaleString()}</p>
          <p className="text-sm text-gray-600 mt-2">Próximo pago: 30/11/2024</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Alertas Críticas</h3>
            <AlertCircle className="w-5 h-5 text-[#D32F2F]" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-2 h-2 bg-[#D32F2F] rounded-full"></div>
              <span className="text-gray-700">Inventario bajo: 5 productos</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span className="text-gray-700">Mantenimiento: Hab. 405</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span className="text-gray-700">Pago vencido: Cliente #1234</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;