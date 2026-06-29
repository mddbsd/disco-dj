export function VendedorPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Panel de Ventas</h1>
        <p className="text-gray-500 mt-1">
          Registrá y gestioná las ventas de tu sucursal.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-12 text-center">
        <svg className="w-24 h-24 text-blue-200 mx-auto mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2zM10 8.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm7 5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
        </svg>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Módulo de Ventas</h2>
        <p className="text-gray-500 max-w-md mx-auto mb-6">
          Esta funcionalidad estará disponible en la Fase 2 del proyecto.
          Incluirá registro de ventas, carrito de compras para clientes,
          y gestión completa del ciclo de venta.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Próximamente en Fase 2
        </div>
      </div>

      {/* Placeholder de funcionalidades futuras */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {[
          { title: 'Registrar Venta', desc: 'Crear una nueva venta para un cliente', icon: '🛒' },
          { title: 'Historial de Ventas', desc: 'Ver el historial completo de ventas', icon: '📋' },
          { title: 'Clientes', desc: 'Gestionar clientes registrados', icon: '👥' },
        ].map((item) => (
          <div key={item.title} className="bg-white rounded-xl shadow-md border border-gray-200 p-6 text-center opacity-60 hover:opacity-100 transition">
            <div className="text-4xl mb-3">{item.icon}</div>
            <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
            <p className="text-sm text-gray-500">{item.desc}</p>
            <span className="inline-block mt-3 text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">Fase 2</span>
          </div>
        ))}
      </div>
    </div>
  );
}
