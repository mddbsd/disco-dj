import { Routes, Route } from 'react-router';
import { AuthProvider } from '@/context/AuthContext';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { CatalogoPage } from '@/pages/CatalogoPage';
import { DetalleDiscoPage } from '@/pages/DetalleDiscoPage';
import { ClientePlaceholderPage } from '@/pages/ClientePlaceholderPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { DisqueroDashboard } from '@/pages/DisqueroDashboard';
import { VendedorPage } from '@/pages/VendedorPage';

function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <h1 className="text-7xl font-bold text-gray-200 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-2">Página no encontrada</p>
      <p className="text-gray-400 mb-8">
        La página que buscas no existe o fue movida.
      </p>
      <a
        href="/"
        className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition"
      >
        Volver al inicio
      </a>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* ═══ Públicas ═══ */}
        <Route path="/" element={<Layout><CatalogoPage /></Layout>} />
        <Route path="/catalogo" element={<Layout><CatalogoPage /></Layout>} />
        <Route path="/login" element={<Layout><LoginPage /></Layout>} />
        <Route path="/register" element={<Layout><RegisterPage /></Layout>} />

        {/* ═══ ADMIN ═══ */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <Layout><AdminDashboard /></Layout>
            </ProtectedRoute>
          }
        />

        {/* ═══ DISQUERO ═══ */}
        <Route
          path="/sucursal"
          element={
            <ProtectedRoute allowedRoles={['DISQUERO']}>
              <Layout><DisqueroDashboard /></Layout>
            </ProtectedRoute>
          }
        />

        {/* ═══ Detalle de disco (público) ═══ */}
        <Route
          path="/catalogo/:id"
          element={<Layout><DetalleDiscoPage /></Layout>}
        />

        {/* ═══ CLIENTE — placeholders Fase 2 ═══ */}
        <Route
          path="/carrito"
          element={
            <ProtectedRoute allowedRoles={['CLIENTE']}>
              <Layout>
                <ClientePlaceholderPage
                  titulo="Carrito de Compras"
                  descripcion="Gestioná tus discos favoritos y completá tus compras."
                  icono="🛒"
                />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/mis-compras"
          element={
            <ProtectedRoute allowedRoles={['CLIENTE']}>
              <Layout>
                <ClientePlaceholderPage
                  titulo="Mis Compras"
                  descripcion="Revisá el historial de todas tus compras realizadas."
                  icono="📋"
                />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* ═══ VENDEDOR ═══ */}
        <Route
          path="/ventas"
          element={
            <ProtectedRoute allowedRoles={['VENDEDOR']}>
              <Layout><VendedorPage /></Layout>
            </ProtectedRoute>
          }
        />

        {/* ═══ 404 ═══ */}
        <Route path="*" element={<Layout><NotFoundPage /></Layout>} />
      </Routes>
    </AuthProvider>
  );
}
