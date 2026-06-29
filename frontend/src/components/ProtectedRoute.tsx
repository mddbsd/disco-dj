import { Navigate, Outlet } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import type { Rol } from '@/types';

interface ProtectedRouteProps {
  allowedRoles?: Rol[];
  children?: React.ReactNode;
}

export function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const { isAuthenticated, user, loading } = useAuth();

  // Mientras verifica la sesión
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600" />
          <span className="text-gray-500 text-sm">Verificando sesión...</span>
        </div>
      </div>
    );
  }

  // No autenticado → redirigir al login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Autenticado pero sin el rol requerido
  if (allowedRoles && user && !allowedRoles.includes(user.rol)) {
    return <Navigate to="/" replace />;
  }

  // Renderizar hijos o outlet (para rutas anidadas)
  return children ? <>{children}</> : <Outlet />;
}
