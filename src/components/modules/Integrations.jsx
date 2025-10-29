
import React, { useState } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Globe, CheckCircle, XCircle, Key, Save, Settings, X } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { toast } from '@/components/ui/use-toast';
    
    const IntegrationCard = ({ integration, onConfigure }) => {
      const isConnected = integration.apiKey && integration.hotelId;
    
      return (
        <motion.div
          whileHover={{ y: -4 }}
          className="card flex flex-col"
        >
          <div className="flex-grow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="text-4xl">{integration.icon}</div>
                <div>
                  <h3 className="font-bold text-gray-900">{integration.name}</h3>
                  <p className="text-sm text-gray-600">{integration.description}</p>
                </div>
              </div>
              {isConnected ? (
                <CheckCircle className="w-6 h-6 text-green-500" />
              ) : (
                <XCircle className="w-6 h-6 text-gray-300" />
              )}
            </div>
            {isConnected && (
                <div className="text-xs bg-green-100 text-green-800 p-2 rounded-md mb-4">
                    <p><strong>API Key:</strong> ...{integration.apiKey.slice(-4)}</p>
                    <p><strong>Hotel ID:</strong> {integration.hotelId}</p>
                </div>
            )}
          </div>
          <Button
            onClick={() => onConfigure(integration.id)}
            className={`${isConnected ? 'bg-gray-700 hover:bg-gray-800' : 'btn-primary'} w-full`}
          >
            <Settings className="w-4 h-4 mr-2" />
            {isConnected ? 'Modificar' : 'Configurar'}
          </Button>
        </motion.div>
      );
    };
    
    const ConfigurationModal = ({ integration, onClose, onSave }) => {
        const [config, setConfig] = useState({
            apiKey: integration.apiKey || '',
            hotelId: integration.hotelId || ''
        });
    
        const handleSave = () => {
            onSave(integration.id, config);
            onClose();
        };
    
        return (
            <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
                    <div className="p-6 border-b flex justify-between items-center">
                        <h3 className="text-xl font-bold">Configurar {integration.name}</h3>
                        <Button onClick={onClose} variant="ghost" size="icon"><X className="w-5 h-5"/></Button>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">API Key</label>
                            <div className="relative">
                                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                                <input 
                                    type="text" 
                                    value={config.apiKey}
                                    onChange={(e) => setConfig({...config, apiKey: e.target.value})}
                                    placeholder={`Ingresa tu API Key de ${integration.name}`} 
                                    className="input-field pl-10" 
                                />
                            </div>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Hotel ID</label>
                            <div className="relative">
                                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                                <input 
                                    type="text" 
                                    value={config.hotelId}
                                    onChange={(e) => setConfig({...config, hotelId: e.target.value})}
                                    placeholder={`Ingresa tu Hotel ID de ${integration.name}`}
                                    className="input-field pl-10"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="p-6 bg-gray-50 flex justify-end gap-3">
                        <Button variant="outline" onClick={onClose}>Cancelar</Button>
                        <Button onClick={handleSave} className="btn-primary">
                            <Save className="w-4 h-4 mr-2"/>
                            Guardar Configuración
                        </Button>
                    </div>
                </motion.div>
            </div>
        );
    };
    
    const Integrations = () => {
      const [integrations, setIntegrations] = useState(() => {
        const savedIntegrations = localStorage.getItem('pms_integrations');
        return savedIntegrations ? JSON.parse(savedIntegrations) : [
            { id: 'booking', name: 'Booking.com', description: 'Sincroniza disponibilidad y reservas', icon: '🏨', apiKey: '', hotelId: '' },
            { id: 'expedia', name: 'Expedia', description: 'Gestión de reservas OTA', icon: '✈️', apiKey: '', hotelId: '' },
            { id: 'airbnb', name: 'Airbnb', description: 'Integración con alojamientos', icon: '🏠', apiKey: '', hotelId: '' }
        ];
      });
      const [configuring, setConfiguring] = useState(null);
    
      const handleSaveConfig = (id, config) => {
        const newIntegrations = integrations.map(int => 
            int.id === id ? { ...int, ...config } : int
        );
        setIntegrations(newIntegrations);
        localStorage.setItem('pms_integrations', JSON.stringify(newIntegrations));
        toast({
            title: "Configuración Guardada",
            description: `La configuración para ${integrations.find(i=>i.id === id).name} ha sido actualizada.`
        });
      };
      
      const currentIntegration = integrations.find(i => i.id === configuring);
    
      return (
        <>
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Integraciones de Canales (OTAs)</h2>
              <p className="text-gray-600 mt-1">Conecta con canales de distribución y servicios externos para sincronizar tus reservas.</p>
            </div>
    
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {integrations.map((integration) => (
                <IntegrationCard 
                    key={integration.id} 
                    integration={integration}
                    onConfigure={setConfiguring}
                />
              ))}
            </div>
            
            <div className="card">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Channel Manager</h3>
                <p className="text-gray-600 mb-4">
                  Para una gestión centralizada y avanzada de múltiples canales, considera usar un Channel Manager. La configuración de API te permitirá conectar el PMS.
                </p>
                <Button variant="outline" onClick={() => toast({title: "Función no implementada", description: "🚧 Esta función no está implementada aún. ¡Pero puedes solicitarla en tu próximo prompt! 🚀"})}>
                  Más información
                </Button>
            </div>
          </div>
          
          <AnimatePresence>
            {configuring && currentIntegration && (
                <ConfigurationModal 
                    integration={currentIntegration}
                    onClose={() => setConfiguring(null)}
                    onSave={handleSaveConfig}
                />
            )}
          </AnimatePresence>
        </>
      );
    };
    
    export default Integrations;
