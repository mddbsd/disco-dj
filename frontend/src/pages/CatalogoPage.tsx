import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router';
import { discoService } from '@/services/discoService';
import type { Disco } from '@/types';

export function CatalogoPage() {
  const [discos, setDiscos] = useState<Disco[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedGenero, setSelectedGenero] = useState('');

  useEffect(() => {
    loadDiscos();
  }, []);

  const loadDiscos = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await discoService.getPublicDiscos();
      setDiscos(data.filter((d) => d.activo !== false));
    } catch {
      setError('Error al cargar el catálogo de discos');
    } finally {
      setLoading(false);
    }
  };

  const generos = useMemo(
    () => [...new Set(discos.map((d) => d.genero.nombre))].sort(),
    [discos]
  );

  const filteredDiscos = useMemo(() => {
    return discos.filter((disco) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        disco.titulo.toLowerCase().includes(q) ||
        disco.artista.nombre.toLowerCase().includes(q) ||
        disco.genero.nombre.toLowerCase().includes(q);
      const matchesGenero =
        !selectedGenero || disco.genero.nombre === selectedGenero;
      return matchesSearch && matchesGenero;
    });
  }, [discos, search, selectedGenero]);

  // --- Loading ---
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600" />
          <span className="text-gray-500 text-sm">Cargando catálogo...</span>
        </div>
      </div>
    );
  }

  // --- Error ---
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
            onClick={loadDiscos}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Catálogo de Discos
        </h1>
        <p className="text-gray-500 mt-1">
          Explora nuestra colección de vinilos, CDs y más.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Buscar por título, artista o género..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-gray-900 placeholder-gray-400"
          />
        </div>
        <select
          value={selectedGenero}
          onChange={(e) => setSelectedGenero(e.target.value)}
          className="w-full sm:w-48 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-gray-900 bg-white"
        >
          <option value="">Todos los géneros</option>
          {generos.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-500 mb-4">
        {filteredDiscos.length === 0
          ? 'No se encontraron discos'
          : `${filteredDiscos.length} disco${filteredDiscos.length === 1 ? '' : 's'} encontrado${filteredDiscos.length === 1 ? '' : 's'}`}
      </p>

      {/* Empty state */}
      {filteredDiscos.length === 0 ? (
        <div className="text-center py-20">
          <svg
            className="w-20 h-20 text-gray-300 mx-auto mb-4"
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
          <p className="text-xl text-gray-500 font-medium">
            No se encontraron discos
          </p>
          <p className="text-gray-400 mt-1">
            {search || selectedGenero
              ? 'Intenta con otros filtros de búsqueda.'
              : 'El catálogo está vacío en este momento.'}
          </p>
          {(search || selectedGenero) && (
            <button
              onClick={() => {
                setSearch('');
                setSelectedGenero('');
              }}
              className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium transition"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      ) : (
        /* Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDiscos.map((disco) => (
            <DiscoCard key={disco.id} disco={disco} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── DiscoCard ─── */
function DiscoCard({ disco }: { disco: Disco }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col">
      {/* Cover image */}
      <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
        {disco.caratulaUrl && !imgError ? (
          <img
            src={disco.caratulaUrl}
            alt={disco.titulo}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg
              className="w-20 h-20 text-gray-300"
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
        {/* Genre badge */}
        <span className="absolute top-3 left-3 bg-black/60 text-white text-xs font-medium px-2.5 py-1 rounded-full backdrop-blur-sm">
          {disco.genero.nombre}
        </span>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-900 text-lg leading-tight mb-1 line-clamp-2">
          {disco.titulo}
        </h3>
        <p className="text-sm text-gray-500 mb-3">{disco.artista.nombre}</p>

        {disco.anioLanzamiento > 0 && (
          <p className="text-xs text-gray-400 mb-2">{disco.anioLanzamiento}</p>
        )}

        <div className="mt-auto flex items-center justify-between">
          <span className="text-xl font-bold text-blue-600">
            ${disco.precioVenta.toFixed(2)}
          </span>
          <Link
            to={`/catalogo/${disco.id}`}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition flex items-center gap-1.5"
            title="Ver detalle"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            Ver
          </Link>
        </div>
      </div>
    </div>
  );
}
