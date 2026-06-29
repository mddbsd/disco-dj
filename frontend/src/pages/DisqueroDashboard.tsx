import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { inventarioService } from '@/services/inventarioService';
import { usuarioService } from '@/services/usuarioService';
import { sucursalService } from '@/services/sucursalService';
import { discoService } from '@/services/discoService';
import type { Inventario, Sucursal, Usuario, Disco } from '@/types';

type TabId = 'inventario' | 'usuarios' | 'mi-sucursal';

interface ModalState<T> {
  open: boolean;
  editing: T | null;
}

export function DisqueroDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('inventario');

  if (!user || !user.sucursalId) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-gray-500">No tienes una sucursal asignada.</p>
      </div>
    );
  }

  const tabs: { id: TabId; label: string }[] = [
    { id: 'inventario', label: 'Inventario' },
    { id: 'usuarios', label: 'Usuarios' },
    { id: 'mi-sucursal', label: 'Mi Sucursal' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Gestión de Sucursal
      </h1>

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

      {activeTab === 'inventario' && <InventarioTabDisquero sucursalId={user.sucursalId} />}
      {activeTab === 'usuarios' && <UsuariosTabDisquero sucursalId={user.sucursalId} />}
      {activeTab === 'mi-sucursal' && <MiSucursalTab sucursalId={user.sucursalId} />}
    </div>
  );
}

/* ===================================================================
   InventarioTabDisquero
   =================================================================== */
function InventarioTabDisquero({ sucursalId }: { sucursalId: number }) {
  const [items, setItems] = useState<Inventario[]>([]);
  const [discos, setDiscos] = useState<Disco[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<ModalState<Inventario>>({ open: false, editing: null });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [inventario, discosData] = await Promise.all([
        inventarioService.getInventario({ sucursalId }),
        discoService.getAdminDiscos(true).catch(() => [] as Disco[]),
      ]);
      setItems(inventario);
      setDiscos(discosData);
    } catch {
      setError('Error al cargar inventario');
    } finally {
      setLoading(false);
    }
  }, [sucursalId]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data: { discoId: number; cantidad: number }) => {
    if (modal.editing) {
      await inventarioService.update(modal.editing.id, { ...data, sucursalId });
    } else {
      await inventarioService.createOrUpdate({ ...data, sucursalId });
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
      setError('Error al eliminar registro');
    }
  };

  const filtered = items.filter(
    (i) =>
      !search.trim() ||
      i.discoTitulo.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <TabHeader
        title="Stock de mi Sucursal"
        onAdd={() => setModal({ open: true, editing: null })}
        search={search}
        onSearchChange={setSearch}
        placeholder="Buscar disco..."
        error={error}
      />

      {loading ? (
        <TableSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState message="No hay stock registrado en esta sucursal" />
      ) : (
        <Table>
          <TableHead cols={['Disco', 'Cantidad', 'Acciones']} />
          <tbody>
            {filtered.map((item) => (
              <TableRow key={item.id}>
                <td className="font-medium text-gray-900">{item.discoTitulo}</td>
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

      <InventarioDisqueroFormModal
        open={modal.open}
        editing={modal.editing}
        discos={discos}
        onClose={() => setModal({ open: false, editing: null })}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={deleteId !== null}
        title="Eliminar stock"
        message="¿Estás seguro de eliminar este registro de inventario?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

/* ===================================================================
   InventarioDisqueroFormModal
   =================================================================== */
function InventarioDisqueroFormModal({
  open,
  editing,
  discos,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: Inventario | null;
  discos: Disco[];
  onClose: () => void;
  onSave: (data: { discoId: number; cantidad: number }) => Promise<void>;
}) {
  const [form, setForm] = useState({ discoId: '', cantidad: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(
        editing
          ? { discoId: editing.discoId.toString(), cantidad: editing.cantidad.toString() }
          : { discoId: '', cantidad: '' }
      );
      setError('');
    }
  }, [open, editing]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.discoId) { setError('Seleccioná un disco'); return; }
    const cantidad = parseInt(form.cantidad);
    if (isNaN(cantidad) || cantidad < 0) { setError('Cantidad inválida'); return; }
    setSaving(true);
    setError('');
    try {
      await onSave({ discoId: Number(form.discoId), cantidad });
    } catch {
      setError('Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModal open={open} title={editing ? 'Editar Stock' : 'Agregar Stock'} onClose={onClose} onSubmit={handleSubmit} saving={saving} error={error}>
      <FormField label="Disco" htmlFor="inv-disco" required>
        <select id="inv-disco" value={form.discoId} onChange={(e) => setForm({ ...form, discoId: e.target.value })} className="form-input" required>
          <option value="">Seleccionar disco...</option>
          {discos.filter(d => d.activo !== false).map((d) => (
            <option key={d.id} value={d.id}>{d.titulo}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Cantidad" htmlFor="inv-cantidad" required>
        <input id="inv-cantidad" type="number" min="0" value={form.cantidad} onChange={(e) => setForm({ ...form, cantidad: e.target.value })} className="form-input" required />
      </FormField>
    </FormModal>
  );
}

/* ===================================================================
   UsuariosTabDisquero
   =================================================================== */
function UsuariosTabDisquero({ sucursalId }: { sucursalId: number }) {
  const [items, setItems] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<ModalState<Usuario>>({ open: false, editing: null });
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await usuarioService.getUsuarios(sucursalId);
      setItems(data);
    } catch {
      setError('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  }, [sucursalId]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data: Partial<Usuario>) => {
    if (modal.editing) {
      await usuarioService.updateUsuario(modal.editing.id, { ...data, sucursalId });
    } else {
      await usuarioService.createUsuario({ ...data, sucursalId } as any);
    }
    setModal({ open: false, editing: null });
    await load();
  };

  const filtered = items.filter(
    (u) =>
      !search.trim() ||
      u.nombre.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const roleColors: Record<string, string> = {
    ADMIN: 'bg-red-100 text-red-800',
    DISQUERO: 'bg-blue-100 text-blue-800',
    VENDEDOR: 'bg-green-100 text-green-800',
    CLIENTE: 'bg-gray-100 text-gray-800',
  };

  return (
    <div>
      <TabHeader
        title="Usuarios de mi Sucursal"
        onAdd={() => setModal({ open: true, editing: null })}
        search={search}
        onSearchChange={setSearch}
        placeholder="Buscar usuario..."
        error={error}
      />

      {loading ? (
        <TableSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState message="No hay usuarios en esta sucursal" />
      ) : (
        <Table>
          <TableHead cols={['Usuario', 'Email', 'Nombre', 'Rol', 'Estado']} />
          <tbody>
            {filtered.map((item) => (
              <TableRow key={item.id}>
                <td className="font-medium text-gray-900">{item.username}</td>
                <td className="text-gray-600">{item.email}</td>
                <td className="text-gray-600">{item.nombre} {item.apellido}</td>
                <td>
                  <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${roleColors[item.rol]}`}>
                    {item.rol}
                  </span>
                </td>
                <td>
                  <StatusBadge active={item.activo} />
                </td>
              </TableRow>
            ))}
          </tbody>
        </Table>
      )}

      <UsuarioDisqueroFormModal
        open={modal.open}
        editing={modal.editing}
        onClose={() => setModal({ open: false, editing: null })}
        onSave={handleSave}
      />
    </div>
  );
}

/* ===================================================================
   UsuarioDisqueroFormModal (sin selector de sucursal ni rol ADMIN)
   =================================================================== */
function UsuarioDisqueroFormModal({
  open,
  editing,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: Usuario | null;
  onClose: () => void;
  onSave: (data: Partial<Usuario>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    username: '',
    email: '',
    nombre: '',
    apellido: '',
    password: '',
    rol: 'VENDEDOR' as string,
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
            }
          : { username: '', email: '', nombre: '', apellido: '', password: '', rol: 'VENDEDOR' }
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
      setError('La contraseña es obligatoria');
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
        rol: form.rol as any,
        activo: editing?.activo ?? true,
      };
      if (form.password.trim()) (data as any).password = form.password;
      await onSave(data);
    } catch {
      setError('Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModal open={open} title={editing ? 'Editar Usuario' : 'Nuevo Usuario'} onClose={onClose} onSubmit={handleSubmit} saving={saving} error={error}>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Nombre" htmlFor="usr-nombre" required>
          <input id="usr-nombre" type="text" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="form-input" required />
        </FormField>
        <FormField label="Apellido" htmlFor="usr-apellido">
          <input id="usr-apellido" type="text" value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} className="form-input" />
        </FormField>
      </div>
      <FormField label="Username" htmlFor="usr-username" required>
        <input id="usr-username" type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="form-input" required />
      </FormField>
      <FormField label="Email" htmlFor="usr-email" required>
        <input id="usr-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="form-input" required />
      </FormField>
      <FormField label={editing ? 'Nueva contraseña (dejar vacío)' : 'Contraseña'} htmlFor="usr-password" required={!editing}>
        <input id="usr-password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="form-input" required={!editing} />
      </FormField>
      <FormField label="Rol" htmlFor="usr-rol">
        <select id="usr-rol" value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })} className="form-input">
          <option value="VENDEDOR">Vendedor</option>
          <option value="DISQUERO">Disquero</option>
          <option value="CLIENTE">Cliente</option>
        </select>
      </FormField>
    </FormModal>
  );
}

/* ===================================================================
   MiSucursalTab
   =================================================================== */
function MiSucursalTab({ sucursalId }: { sucursalId: number }) {
  const [sucursal, setSucursal] = useState<Sucursal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sucursalService.getSucursales().then((list) => {
      const found = list.find((s) => s.id === sucursalId);
      setSucursal(found || null);
    }).finally(() => setLoading(false));
  }, [sucursalId]);

  if (loading) return <TableSkeleton />;

  if (!sucursal) {
    return (
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-8 text-center">
        <p className="text-gray-500">No se encontró información de la sucursal.</p>
      </div>
    );
  }

  const fields = [
    { label: 'Nombre', value: sucursal.nombre },
    { label: 'Dirección', value: sucursal.direccion || '—' },
    { label: 'Teléfono', value: sucursal.telefono || '—' },
    { label: 'Email', value: sucursal.email || '—' },
  ];

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 max-w-lg">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Información de la Sucursal</h2>
      <dl className="space-y-4">
        {fields.map((f) => (
          <div key={f.label}>
            <dt className="text-sm font-medium text-gray-500">{f.label}</dt>
            <dd className="mt-1 text-gray-900">{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ===================================================================
   Componentes auxiliares
   =================================================================== */

function TabHeader({ title, onAdd, search, onSearchChange, placeholder, error }: {
  title: string; onAdd: () => void; search: string; onSearchChange: (v: string) => void;
  placeholder: string; error: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
        <button onClick={onAdd} className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition flex items-center gap-1.5">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo
        </button>
      </div>
      <div className="relative w-full sm:w-64">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input type="text" placeholder={placeholder} value={search} onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm text-gray-900" />
      </div>
      {error && <p className="text-red-600 text-sm w-full">{error}</p>}
    </div>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto bg-white rounded-xl shadow-md border border-gray-200"><table className="min-w-full divide-y divide-gray-200">{children}</table></div>;
}

function TableHead({ cols }: { cols: string[] }) {
  return (
    <thead className="bg-gray-50">
      <tr>
        {cols.map((col) => (
          <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{col}</th>
        ))}
      </tr>
    </thead>
  );
}

function TableRow({ children }: { children: React.ReactNode }) {
  return <tr className="border-t border-gray-100 hover:bg-blue-50/40 transition">{children}</tr>;
}

function StatusBadge({ active }: { active: boolean }) {
  return active ? (
    <span className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-100 text-green-700">Activo</span>
  ) : (
    <span className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">Inactivo</span>
  );
}

function ActionButtons({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <button onClick={onEdit} className="text-blue-600 hover:text-blue-800 text-sm font-medium transition" title="Editar">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      </button>
      <button onClick={onDelete} className="text-red-600 hover:text-red-800 text-sm font-medium transition" title="Eliminar">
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
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-10 bg-gray-100 rounded" />)}
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-16 bg-white rounded-xl shadow-md border border-gray-200">
      <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
      </svg>
      <p className="text-gray-500 font-medium">{message}</p>
    </div>
  );
}

function ConfirmDialog({ open, title, message, onConfirm, onCancel }: {
  open: boolean; title: string; message: string; onConfirm: () => void; onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition">Cancelar</button>
          <button onClick={onConfirm} className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition">Eliminar</button>
        </div>
      </div>
    </div>
  );
}

function FormModal({ open, title, children, onClose, onSubmit, saving, error }: {
  open: boolean; title: string; children: React.ReactNode; onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>; saving: boolean; error: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition" aria-label="Cerrar">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-lg mb-4 text-sm">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-4">
          {children}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition" disabled={saving}>Cancelar</button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition disabled:opacity-50 flex items-center gap-2">
              {saving ? (
                <><div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" /><span>Guardando...</span></>
              ) : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({ label, htmlFor, required, children }: {
  label: string; htmlFor: string; required?: boolean; children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
