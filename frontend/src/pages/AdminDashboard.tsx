import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { discoService, type DiscoCreateData } from '@/services/discoService';
import { sucursalService } from '@/services/sucursalService';
import { usuarioService } from '@/services/usuarioService';
import { artistaService } from '@/services/artistaService';
import { generoService } from '@/services/generoService';
import { inventarioService } from '@/services/inventarioService';
import type { Disco, Sucursal, Usuario, Rol, ArtistaInfo, GeneroInfo, Inventario } from '@/types';

/* ===================================================================
   Tipos locales
   =================================================================== */
type TabId = 'dashboard' | 'sucursales' | 'usuarios' | 'discos' | 'inventario';

interface ModalState<T> {
  open: boolean;
  editing: T | null;
}

/* ===================================================================
   AdminDashboard
   =================================================================== */
export function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab') as TabId | null;
  const [activeTab, setActiveTab] = useState<TabId>(
    tabFromUrl && ['dashboard', 'sucursales', 'usuarios', 'discos', 'inventario'].includes(tabFromUrl)
      ? tabFromUrl
      : 'dashboard'
  );

  // Sincronizar tab con URL
  useEffect(() => {
    const current = searchParams.get('tab') as TabId | null;
    if (activeTab === 'dashboard' && !current) return;
    if (current !== activeTab) {
      if (activeTab === 'dashboard') {
        setSearchParams({}, { replace: true });
      } else {
        setSearchParams({ tab: activeTab }, { replace: true });
      }
    }
  }, [activeTab, searchParams, setSearchParams]);

  const tabs: { id: TabId; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'sucursales', label: 'Sucursales' },
    { id: 'usuarios', label: 'Usuarios' },
    { id: 'discos', label: 'Discos' },
    { id: 'inventario', label: 'Inventario' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Panel de Administración
      </h1>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap px-5 py-3 text-sm font-medium rounded-t-lg transition ${
                activeTab === tab.id
                  ? 'bg-white text-blue-600 border-b-2 border-blue-600 -mb-[2px]'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      {activeTab === 'dashboard' && <DashboardTab />}
      {activeTab === 'sucursales' && <SucursalesTab />}
      {activeTab === 'usuarios' && <UsuariosTab />}
      {activeTab === 'discos' && <DiscosTab />}
      {activeTab === 'inventario' && <InventarioTab />}
    </div>
  );
}

/* ===================================================================
   DashboardTab — Resumen
   =================================================================== */
function DashboardTab() {
  const [stats, setStats] = useState({
    sucursales: 0,
    usuarios: 0,
    discos: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      sucursalService.getSucursales().catch(() => []),
      usuarioService.getUsuarios().catch(() => []),
      discoService.getPublicDiscos().catch(() => []),
    ])
      .then(([sucursales, usuarios, discos]) => {
        setStats({
          sucursales: sucursales.length,
          usuarios: usuarios.length,
          discos: discos.length,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600" />
      </div>
    );
  }

  const cards = [
    {
      label: 'Sucursales',
      value: stats.sucursales,
      color: 'bg-blue-500',
      icon: '🏢',
    },
    {
      label: 'Usuarios',
      value: stats.usuarios,
      color: 'bg-green-500',
      icon: '👥',
    },
    {
      label: 'Discos',
      value: stats.discos,
      color: 'bg-purple-500',
      icon: '💿',
    },
  ];

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Resumen General</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition"
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-14 h-14 ${card.color} rounded-xl flex items-center justify-center text-2xl`}
              >
                {card.icon}
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">
                  {card.label}
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {card.value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===================================================================
   SucursalesTab — CRUD
   =================================================================== */
function SucursalesTab() {
  const [items, setItems] = useState<Sucursal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<ModalState<Sucursal>>({
    open: false,
    editing: null,
  });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await sucursalService.getSucursales());
    } catch {
      setError('Error al cargar sucursales');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter(
    (s) =>
      !search.trim() ||
      s.nombre.toLowerCase().includes(search.toLowerCase()) ||
      s.direccion.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (data: Partial<Sucursal>) => {
    if (modal.editing) {
      await sucursalService.updateSucursal(modal.editing.id, data);
    } else {
      await sucursalService.createSucursal(data);
    }
    setModal({ open: false, editing: null });
    await load();
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await sucursalService.deleteSucursal(deleteId);
      setDeleteId(null);
      await load();
    } catch {
      setError('Error al eliminar sucursal');
    }
  };

  return (
    <div>
      <TabHeader
        title="Sucursales"
        onAdd={() => setModal({ open: true, editing: null })}
        search={search}
        onSearchChange={setSearch}
        placeholder="Buscar sucursal..."
        error={error}
      />

      {loading ? (
        <TableSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState message="No hay sucursales registradas" />
      ) : (
        <Table>
          <TableHead cols={['Nombre', 'Dirección', 'Teléfono', 'Email', 'Estado', 'Acciones']} />
          <tbody>
            {filtered.map((item) => (
              <TableRow key={item.id}>
                <td className="font-medium text-gray-900">{item.nombre}</td>
                <td className="text-gray-600">{item.direccion}</td>
                <td className="text-gray-600">{item.telefono}</td>
                <td className="text-gray-600">{item.email}</td>
                <td>
                  <StatusBadge active={item.activo} />
                </td>
                <td>
                  <ActionButtons
                    onEdit={() => setModal({ open: true, editing: item })}
                    onDelete={() => setDeleteId(item.id)}
                  />
                </td>
              </TableRow>
            ))}
          </tbody>
        </Table>
      )}

      {/* Modal crear/editar */}
      <SucursalFormModal
        open={modal.open}
        editing={modal.editing}
        onClose={() => setModal({ open: false, editing: null })}
        onSave={handleSave}
      />

      {/* Confirmar eliminación */}
      <ConfirmDialog
        open={deleteId !== null}
        title="Eliminar sucursal"
        message="¿Estás seguro de eliminar esta sucursal? Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

/* ===================================================================
   UsuariosTab — CRUD
   =================================================================== */
function UsuariosTab() {
  const [items, setItems] = useState<Usuario[]>([]);
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<ModalState<Usuario>>({
    open: false,
    editing: null,
  });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [usuarios, sucs] = await Promise.all([
        usuarioService.getUsuarios(),
        sucursalService.getSucursales().catch(() => [] as Sucursal[]),
      ]);
      setItems(usuarios);
      setSucursales(sucs);
    } catch {
      setError('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter(
    (u) =>
      !search.trim() ||
      u.nombre.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (data: Partial<Usuario>) => {
    if (modal.editing) {
      await usuarioService.updateUsuario(modal.editing.id, data);
    } else {
      await usuarioService.createUsuario(data);
    }
    setModal({ open: false, editing: null });
    await load();
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await usuarioService.deleteUsuario(deleteId);
      setDeleteId(null);
      await load();
    } catch {
      setError('Error al eliminar usuario');
    }
  };

  const roleColors: Record<Rol, string> = {
    ADMIN: 'bg-red-100 text-red-800',
    DISQUERO: 'bg-blue-100 text-blue-800',
    VENDEDOR: 'bg-green-100 text-green-800',
    CLIENTE: 'bg-gray-100 text-gray-800',
  };

  return (
    <div>
      <TabHeader
        title="Usuarios"
        onAdd={() => setModal({ open: true, editing: null })}
        search={search}
        onSearchChange={setSearch}
        placeholder="Buscar usuario..."
        error={error}
      />

      {loading ? (
        <TableSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState message="No hay usuarios registrados" />
      ) : (
        <Table>
          <TableHead
            cols={['Usuario', 'Email', 'Nombre', 'Rol', 'Sucursal', 'Estado', 'Acciones']}
          />
          <tbody>
            {filtered.map((item) => (
              <TableRow key={item.id}>
                <td className="font-medium text-gray-900">{item.username}</td>
                <td className="text-gray-600">{item.email}</td>
                <td className="text-gray-600">
                  {item.nombre} {item.apellido}
                </td>
                <td>
                  <span
                    className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      roleColors[item.rol]
                    }`}
                  >
                    {item.rol}
                  </span>
                </td>
                <td className="text-gray-600">
                  {item.sucursalId
                    ? sucursales.find((s) => s.id === item.sucursalId)?.nombre ??
                      `ID: ${item.sucursalId}`
                    : '—'}
                </td>
                <td>
                  <StatusBadge active={item.activo} />
                </td>
                <td>
                  <ActionButtons
                    onEdit={() => setModal({ open: true, editing: item })}
                    onDelete={() => setDeleteId(item.id)}
                  />
                </td>
              </TableRow>
            ))}
          </tbody>
        </Table>
      )}

      <UsuarioFormModal
        open={modal.open}
        editing={modal.editing}
        sucursales={sucursales}
        onClose={() => setModal({ open: false, editing: null })}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={deleteId !== null}
        title="Eliminar usuario"
        message="¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

/* ===================================================================
   DiscosTab — CRUD
   =================================================================== */
function DiscosTab() {
  const [items, setItems] = useState<Disco[]>([]);
  const [artistas, setArtistas] = useState<ArtistaInfo[]>([]);
  const [generos, setGeneros] = useState<GeneroInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<ModalState<Disco>>({
    open: false,
    editing: null,
  });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [discosData, artistasData, generosData] = await Promise.all([
        discoService.getAdminDiscos(true),
        artistaService.getArtistas(),
        generoService.getGeneros(),
      ]);
      setItems(discosData);
      setArtistas(artistasData);
      setGeneros(generosData);
    } catch {
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter(
    (d) =>
      !search.trim() ||
      d.titulo.toLowerCase().includes(search.toLowerCase()) ||
      d.artista.nombre.toLowerCase().includes(search.toLowerCase()) ||
      d.genero.nombre.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (data: DiscoCreateData & { activo?: boolean }) => {
    if (modal.editing) {
      await discoService.updateDisco(modal.editing.id, data);
    } else {
      await discoService.createDisco(data);
    }
    setModal({ open: false, editing: null });
    await load();
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await discoService.deleteDisco(deleteId);
      setDeleteId(null);
      await load();
    } catch {
      setError('Error al eliminar disco');
    }
  };

  return (
    <div>
      <TabHeader
        title="Discos"
        onAdd={() => setModal({ open: true, editing: null })}
        search={search}
        onSearchChange={setSearch}
        placeholder="Buscar disco..."
        error={error}
      />

      {loading ? (
        <TableSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState message="No hay discos registrados" />
      ) : (
        <Table>
          <TableHead
            cols={['Título', 'Artista', 'Género', 'Año', 'Precio', 'Estado', 'Acciones']}
          />
          <tbody>
            {filtered.map((item) => (
              <TableRow key={item.id}>
                <td className="font-medium text-gray-900 max-w-[200px] truncate">
                  {item.titulo}
                </td>
                <td className="text-gray-600">{item.artista.nombre}</td>
                <td className="text-gray-600">{item.genero.nombre}</td>
                <td className="text-gray-600">{item.anioLanzamiento}</td>
                <td className="text-gray-900 font-medium">
                  ${item.precioVenta.toFixed(2)}
                </td>
                <td>
                  <StatusBadge active={item.activo} />
                </td>
                <td>
                  <ActionButtons
                    onEdit={() => setModal({ open: true, editing: item })}
                    onDelete={() => setDeleteId(item.id)}
                  />
                </td>
              </TableRow>
            ))}
          </tbody>
        </Table>
      )}

      <DiscoFormModal
        open={modal.open}
        editing={modal.editing}
        artistas={artistas}
        generos={generos}
        onClose={() => setModal({ open: false, editing: null })}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={deleteId !== null}
        title="Eliminar disco"
        message="¿Estás seguro de eliminar este disco? Esta acción no se puede deshacer."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

/* ===================================================================
   InventarioTab — Gestión de stock
   =================================================================== */
function InventarioTab() {
  const [items, setItems] = useState<Inventario[]>([]);
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [discos, setDiscos] = useState<Disco[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroSucursal, setFiltroSucursal] = useState('');
  const [filtroDisco, setFiltroDisco] = useState('');
  const [modal, setModal] = useState<ModalState<Inventario>>({ open: false, editing: null });
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: { sucursalId?: number; discoId?: number } = {};
      if (filtroSucursal) params.sucursalId = Number(filtroSucursal);
      if (filtroDisco) params.discoId = Number(filtroDisco);

      const [inventario, sucs, discosData] = await Promise.all([
        inventarioService.getInventario(params),
        sucursalService.getSucursales().catch(() => [] as Sucursal[]),
        discoService.getAdminDiscos(true).catch(() => [] as Disco[]),
      ]);
      setItems(inventario);
      setSucursales(sucs);
      setDiscos(discosData);
    } catch {
      setError('Error al cargar inventario');
    } finally {
      setLoading(false);
    }
  }, [filtroSucursal, filtroDisco]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data: { discoId: number; sucursalId: number; cantidad: number }) => {
    if (modal.editing) {
      await inventarioService.update(modal.editing.id, data);
    } else {
      await inventarioService.createOrUpdate(data);
    }
    setModal({ open: false, editing: null });
    await load();
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await inventarioService.delete(deleteId);
      setDeleteId(null);
      await load();
    } catch {
      setError('Error al eliminar registro de inventario');
    }
  };

  return (
    <div>
      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <select
          value={filtroSucursal}
          onChange={(e) => setFiltroSucursal(e.target.value)}
          className="w-full sm:w-48 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900 bg-white"
        >
          <option value="">Todas las sucursales</option>
          {sucursales.map((s) => (
            <option key={s.id} value={s.id}>{s.nombre}</option>
          ))}
        </select>
        <select
          value={filtroDisco}
          onChange={(e) => setFiltroDisco(e.target.value)}
          className="w-full sm:w-48 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900 bg-white"
        >
          <option value="">Todos los discos</option>
          {discos.map((d) => (
            <option key={d.id} value={d.id}>{d.titulo}</option>
          ))}
        </select>
        <button
          onClick={() => setModal({ open: true, editing: null })}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition flex items-center gap-1.5"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Agregar Stock
        </button>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      {loading ? (
        <TableSkeleton />
      ) : items.length === 0 ? (
        <EmptyState message="No hay registros de inventario" />
      ) : (
        <Table>
          <TableHead cols={['Disco', 'Sucursal', 'Cantidad', 'Acciones']} />
          <tbody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <td className="font-medium text-gray-900">{item.discoTitulo}</td>
                <td className="text-gray-600">{item.sucursalNombre}</td>
                <td className="text-gray-900 font-semibold">{item.cantidad}</td>
                <td>
                  <ActionButtons
                    onEdit={() => setModal({ open: true, editing: item })}
                    onDelete={() => setDeleteId(item.id)}
                  />
                </td>
              </TableRow>
            ))}
          </tbody>
        </Table>
      )}

      <InventarioFormModal
        open={modal.open}
        editing={modal.editing}
        sucursales={sucursales}
        discos={discos}
        onClose={() => setModal({ open: false, editing: null })}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={deleteId !== null}
        title="Eliminar inventario"
        message="¿Estás seguro de eliminar este registro de inventario?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

/* ===================================================================
   Componentes auxiliares compartidos
   =================================================================== */

function TabHeader({
  title,
  onAdd,
  search,
  onSearchChange,
  placeholder,
  error,
}: {
  title: string;
  onAdd: () => void;
  search: string;
  onSearchChange: (v: string) => void;
  placeholder: string;
  error: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
        <button
          onClick={onAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition flex items-center gap-1.5"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo
        </button>
      </div>
      <div className="relative w-full sm:w-64">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder={placeholder}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm text-gray-900"
        />
      </div>
      {error && (
        <p className="text-red-600 text-sm w-full">{error}</p>
      )}
    </div>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow-md border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">{children}</table>
    </div>
  );
}

function TableHead({ cols }: { cols: string[] }) {
  return (
    <thead className="bg-gray-50">
      <tr>
        {cols.map((col) => (
          <th
            key={col}
            className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
          >
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function TableRow({ children }: { children: React.ReactNode }) {
  return (
    <tr className="border-t border-gray-100 hover:bg-blue-50/40 transition">
      {children}
    </tr>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return active ? (
    <span className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-100 text-green-700">
      Activo
    </span>
  ) : (
    <span className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">
      Inactivo
    </span>
  );
}

function ActionButtons({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onEdit}
        className="text-blue-600 hover:text-blue-800 text-sm font-medium transition"
        title="Editar"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      </button>
      <button
        onClick={onDelete}
        className="text-red-600 hover:text-red-800 text-sm font-medium transition"
        title="Eliminar"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8">
      <div className="animate-pulse space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 bg-gray-100 rounded" />
        ))}
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-16 bg-white rounded-xl shadow-md border border-gray-200">
      <svg
        className="w-16 h-16 text-gray-300 mx-auto mb-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1}
          d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
        />
      </svg>
      <p className="text-gray-500 font-medium">{message}</p>
    </div>
  );
}

/* ===================================================================
   ConfirmDialog
   =================================================================== */
function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===================================================================
   SucursalFormModal
   =================================================================== */
function SucursalFormModal({
  open,
  editing,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: Sucursal | null;
  onClose: () => void;
  onSave: (data: Partial<Sucursal>) => Promise<void>;
}) {
  const [form, setForm] = useState({ nombre: '', direccion: '', telefono: '', email: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(
        editing
          ? {
              nombre: editing.nombre,
              direccion: editing.direccion,
              telefono: editing.telefono,
              email: editing.email,
            }
          : { nombre: '', direccion: '', telefono: '', email: '' }
      );
      setError('');
    }
  }, [open, editing]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()) {
      setError('El nombre es obligatorio');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        nombre: form.nombre.trim(),
        direccion: form.direccion.trim(),
        telefono: form.telefono.trim(),
        email: form.email.trim(),
        activo: editing?.activo ?? true,
      });
    } catch {
      setError('Error al guardar la sucursal');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModal
      open={open}
      title={editing ? 'Editar Sucursal' : 'Nueva Sucursal'}
      onClose={onClose}
      onSubmit={handleSubmit}
      saving={saving}
      error={error}
    >
      <FormField label="Nombre" htmlFor="suc-nombre" required>
        <input
          id="suc-nombre"
          type="text"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className="form-input"
          required
        />
      </FormField>
      <FormField label="Dirección" htmlFor="suc-direccion">
        <input
          id="suc-direccion"
          type="text"
          value={form.direccion}
          onChange={(e) => setForm({ ...form, direccion: e.target.value })}
          className="form-input"
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Teléfono" htmlFor="suc-telefono">
          <input
            id="suc-telefono"
            type="text"
            value={form.telefono}
            onChange={(e) => setForm({ ...form, telefono: e.target.value })}
            className="form-input"
          />
        </FormField>
        <FormField label="Email" htmlFor="suc-email">
          <input
            id="suc-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="form-input"
          />
        </FormField>
      </div>
    </FormModal>
  );
}

/* ===================================================================
   UsuarioFormModal
   =================================================================== */
function UsuarioFormModal({
  open,
  editing,
  sucursales,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: Usuario | null;
  sucursales: Sucursal[];
  onClose: () => void;
  onSave: (data: Partial<Usuario>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    username: '',
    email: '',
    nombre: '',
    apellido: '',
    password: '',
    rol: 'CLIENTE' as Rol,
    sucursalId: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(
        editing
          ? {
              username: editing.username,
              email: editing.email,
              nombre: editing.nombre,
              apellido: editing.apellido,
              password: '',
              rol: editing.rol,
              sucursalId: editing.sucursalId?.toString() || '',
            }
          : {
              username: '',
              email: '',
              nombre: '',
              apellido: '',
              password: '',
              rol: 'CLIENTE',
              sucursalId: '',
            }
      );
      setError('');
    }
  }, [open, editing]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username.trim() || !form.email.trim() || !form.nombre.trim()) {
      setError('Los campos marcados son obligatorios');
      return;
    }
    if (!editing && !form.password.trim()) {
      setError('La contraseña es obligatoria para nuevos usuarios');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const data: Partial<Usuario> = {
        username: form.username.trim(),
        email: form.email.trim(),
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        rol: form.rol,
        sucursalId: form.sucursalId ? Number(form.sucursalId) : undefined,
        activo: editing?.activo ?? true,
      };
      if (form.password.trim()) {
        (data as any).password = form.password;
      }
      await onSave(data);
    } catch {
      setError('Error al guardar el usuario');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModal
      open={open}
      title={editing ? 'Editar Usuario' : 'Nuevo Usuario'}
      onClose={onClose}
      onSubmit={handleSubmit}
      saving={saving}
      error={error}
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Nombre" htmlFor="usr-nombre" required>
          <input
            id="usr-nombre"
            type="text"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="form-input"
            required
          />
        </FormField>
        <FormField label="Apellido" htmlFor="usr-apellido">
          <input
            id="usr-apellido"
            type="text"
            value={form.apellido}
            onChange={(e) => setForm({ ...form, apellido: e.target.value })}
            className="form-input"
          />
        </FormField>
      </div>
      <FormField label="Username" htmlFor="usr-username" required>
        <input
          id="usr-username"
          type="text"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          className="form-input"
          required
        />
      </FormField>
      <FormField label="Email" htmlFor="usr-email" required>
        <input
          id="usr-email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="form-input"
          required
        />
      </FormField>
      <FormField label={editing ? 'Nueva contraseña (dejar vacío para mantener)' : 'Contraseña'} htmlFor="usr-password" required={!editing}>
        <input
          id="usr-password"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="form-input"
          required={!editing}
        />
      </FormField>
      <FormField label="Rol" htmlFor="usr-rol">
        <select
          id="usr-rol"
          value={form.rol}
          onChange={(e) => setForm({ ...form, rol: e.target.value as Rol })}
          className="form-input"
        >
          <option value="CLIENTE">Cliente</option>
          <option value="VENDEDOR">Vendedor</option>
          <option value="DISQUERO">Disquero</option>
          <option value="ADMIN">Admin</option>
        </select>
      </FormField>
      <FormField label="Sucursal" htmlFor="usr-sucursal">
        <select
          id="usr-sucursal"
          value={form.sucursalId}
          onChange={(e) => setForm({ ...form, sucursalId: e.target.value })}
          className="form-input"
        >
          <option value="">Sin sucursal</option>
          {sucursales.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nombre}
            </option>
          ))}
        </select>
      </FormField>
    </FormModal>
  );
}

/* ===================================================================
   DiscoFormModal
   =================================================================== */
function DiscoFormModal({
  open,
  editing,
  artistas,
  generos,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: Disco | null;
  artistas: ArtistaInfo[];
  generos: GeneroInfo[];
  onClose: () => void;
  onSave: (data: DiscoCreateData & { activo?: boolean }) => Promise<void>;
}) {
  const [form, setForm] = useState({
    titulo: '',
    artistaId: '',
    generoId: '',
    anioLanzamiento: '',
    precioVenta: '',
    caratulaUrl: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(
        editing
          ? {
              titulo: editing.titulo,
              artistaId: editing.artista.id.toString(),
              generoId: editing.genero.id.toString(),
              anioLanzamiento: editing.anioLanzamiento.toString(),
              precioVenta: editing.precioVenta.toString(),
              caratulaUrl: editing.caratulaUrl || '',
            }
          : {
              titulo: '',
              artistaId: '',
              generoId: '',
              anioLanzamiento: '',
              precioVenta: '',
              caratulaUrl: '',
            }
      );
      setError('');
    }
  }, [open, editing]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titulo.trim()) {
      setError('El título es obligatorio');
      return;
    }
    if (!form.artistaId) {
      setError('Selecciona un artista');
      return;
    }
    if (!form.generoId) {
      setError('Selecciona un género');
      return;
    }
    const precio = parseFloat(form.precioVenta);
    if (isNaN(precio) || precio < 0) {
      setError('Ingresa un precio válido');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        titulo: form.titulo.trim(),
        artistaId: Number(form.artistaId),
        generoId: Number(form.generoId),
        anioLanzamiento: form.anioLanzamiento ? parseInt(form.anioLanzamiento) : 0,
        precioVenta: precio,
        caratulaUrl: form.caratulaUrl.trim(),
        activo: editing?.activo ?? true,
      });
    } catch {
      setError('Error al guardar el disco');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModal
      open={open}
      title={editing ? 'Editar Disco' : 'Nuevo Disco'}
      onClose={onClose}
      onSubmit={handleSubmit}
      saving={saving}
      error={error}
    >
      <FormField label="Título" htmlFor="disco-titulo" required>
        <input
          id="disco-titulo"
          type="text"
          value={form.titulo}
          onChange={(e) => setForm({ ...form, titulo: e.target.value })}
          className="form-input"
          required
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Artista" htmlFor="disco-artista" required>
          <select
            id="disco-artista"
            value={form.artistaId}
            onChange={(e) => setForm({ ...form, artistaId: e.target.value })}
            className="form-input"
            required
          >
            <option value="">Seleccionar...</option>
            {artistas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Género" htmlFor="disco-genero" required>
          <select
            id="disco-genero"
            value={form.generoId}
            onChange={(e) => setForm({ ...form, generoId: e.target.value })}
            className="form-input"
            required
          >
            <option value="">Seleccionar...</option>
            {generos.map((g) => (
              <option key={g.id} value={g.id}>
                {g.nombre}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Año" htmlFor="disco-ano">
          <input
            id="disco-ano"
            type="number"
            value={form.anioLanzamiento}
            onChange={(e) => setForm({ ...form, anioLanzamiento: e.target.value })}
            className="form-input"
            min={1800}
            max={2030}
          />
        </FormField>
        <FormField label="Precio ($)" htmlFor="disco-precio" required>
          <input
            id="disco-precio"
            type="number"
            step="0.01"
            min="0"
            value={form.precioVenta}
            onChange={(e) => setForm({ ...form, precioVenta: e.target.value })}
            className="form-input"
            required
          />
        </FormField>
      </div>
      <FormField label="URL de carátula" htmlFor="disco-caratula">
        <input
          id="disco-caratula"
          type="url"
          value={form.caratulaUrl}
          onChange={(e) => setForm({ ...form, caratulaUrl: e.target.value })}
          className="form-input"
          placeholder="https://ejemplo.com/caratula.jpg"
        />
      </FormField>
    </FormModal>
  );
}

/* ===================================================================
   InventarioFormModal
   =================================================================== */
function InventarioFormModal({
  open,
  editing,
  sucursales,
  discos,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: Inventario | null;
  sucursales: Sucursal[];
  discos: Disco[];
  onClose: () => void;
  onSave: (data: { discoId: number; sucursalId: number; cantidad: number }) => Promise<void>;
}) {
  const [form, setForm] = useState({
    discoId: '',
    sucursalId: '',
    cantidad: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(
        editing
          ? {
              discoId: editing.discoId.toString(),
              sucursalId: editing.sucursalId.toString(),
              cantidad: editing.cantidad.toString(),
            }
          : { discoId: '', sucursalId: '', cantidad: '' }
      );
      setError('');
    }
  }, [open, editing]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.discoId || !form.sucursalId) {
      setError('Debes seleccionar un disco y una sucursal');
      return;
    }
    const cantidad = parseInt(form.cantidad);
    if (isNaN(cantidad) || cantidad < 0) {
      setError('La cantidad debe ser un número válido mayor o igual a 0');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        discoId: Number(form.discoId),
        sucursalId: Number(form.sucursalId),
        cantidad,
      });
    } catch {
      setError('Error al guardar el inventario');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModal
      open={open}
      title={editing ? 'Editar Stock' : 'Agregar Stock'}
      onClose={onClose}
      onSubmit={handleSubmit}
      saving={saving}
      error={error}
    >
      <FormField label="Disco" htmlFor="inv-disco" required>
        <select
          id="inv-disco"
          value={form.discoId}
          onChange={(e) => setForm({ ...form, discoId: e.target.value })}
          className="form-input"
          required
        >
          <option value="">Seleccionar disco...</option>
          {discos.map((d) => (
            <option key={d.id} value={d.id}>{d.titulo}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Sucursal" htmlFor="inv-sucursal" required>
        <select
          id="inv-sucursal"
          value={form.sucursalId}
          onChange={(e) => setForm({ ...form, sucursalId: e.target.value })}
          className="form-input"
          required
        >
          <option value="">Seleccionar sucursal...</option>
          {sucursales.map((s) => (
            <option key={s.id} value={s.id}>{s.nombre}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Cantidad" htmlFor="inv-cantidad" required>
        <input
          id="inv-cantidad"
          type="number"
          min="0"
          value={form.cantidad}
          onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
          className="form-input"
          required
        />
      </FormField>
    </FormModal>
  );
}

/* ===================================================================
   FormModal genérico
   =================================================================== */
function FormModal({
  open,
  title,
  children,
  onClose,
  onSubmit,
  saving,
  error,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  saving: boolean;
  error: string;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
            aria-label="Cerrar"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          {children}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
              disabled={saving}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                  <span>Guardando...</span>
                </>
              ) : (
                'Guardar'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-gray-700 mb-1"
      >
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
