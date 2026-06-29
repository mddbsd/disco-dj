export function ClientePlaceholderPage({
  titulo,
  descripcion,
  icono,
}: {
  titulo: string;
  descripcion: string;
  icono: string;
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-12 text-center">
        <div className="text-6xl mb-6">{icono}</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">{titulo}</h1>
        <p className="text-gray-500 max-w-md mx-auto text-lg">{descripcion}</p>
        <div className="inline-flex items-center gap-2 mt-6 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Próximamente en Fase 2
        </div>
      </div>
    </div>
  );
}
