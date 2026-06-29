import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { discoService } from '@/services/discoService';
import type { Disco } from '@/types';

export function DetalleDiscoPage() {
  const { id } = useParams<{ id: string }>();
  const [disco, setDisco] = useState<Disco | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const data = await discoService.getPublicDiscoById(Number(id));
      setDisco(data);
    } catch {
      setError('Error al cargar el disco');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600" />
          <span className="text-gray-500 text-sm">Cargando disco...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <svg
            className="w-16 h-16 text-red-400 mx-auto mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <p className="text-red-600 font-medium">{error}</p>
          <button
            onClick={load}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (!disco) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm">
        <Link
          to="/catalogo"
          className="text-blue-600 hover:text-blue-800 transition"
        >
          ← Volver al catálogo
        </Link>
      </nav>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Columna izquierda — Imagen */}
          <div className="bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center p-8 md:p-12">
            {disco.caratulaUrl && !imgError ? (
              <img
                src={disco.caratulaUrl}
                alt={disco.titulo}
                className="w-full max-w-md rounded-xl shadow-2xl"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-64 h-64 flex items-center justify-center">
                <svg
                  className="w-32 h-32 text-gray-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Columna derecha — Info */}
          <div className="p-8 md:p-12 flex flex-col justify-center">
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full self-start mb-4">
              {disco.genero.nombre}
            </span>

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              {disco.titulo}
            </h1>

            <p className="text-xl text-gray-600 mb-6">
              {disco.artista.nombre}
            </p>

            {disco.anioLanzamiento > 0 && (
              <p className="text-sm text-gray-400 mb-2">
                Año:{' '}
                <span className="text-gray-700 font-medium">
                  {disco.anioLanzamiento}
                </span>
              </p>
            )}

            <div className="border-t border-gray-100 pt-6 mt-4">
              <p className="text-sm text-gray-500 mb-1">Precio</p>
              <p className="text-4xl font-bold text-blue-600">
                ${disco.precioVenta.toFixed(2)}
              </p>
            </div>

            {disco.activo === false && (
              <div className="mt-4 bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm font-medium">
                Este disco no está disponible actualmente
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
