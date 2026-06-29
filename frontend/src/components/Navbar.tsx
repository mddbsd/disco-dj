import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const closeMenu = () => setIsOpen(false);

  type NavLink = { label: string; to: string; show: boolean };

  const links: NavLink[] = [
    { label: 'Catálogo', to: '/catalogo', show: true },
    // ADMIN
    { label: 'Admin', to: '/admin', show: user?.rol === 'ADMIN' },
    {
      label: 'Sucursales',
      to: '/admin?tab=sucursales',
      show: user?.rol === 'ADMIN',
    },
    {
      label: 'Usuarios',
      to: '/admin?tab=usuarios',
      show: user?.rol === 'ADMIN',
    },
    {
      label: 'Discos',
      to: '/admin?tab=discos',
      show: user?.rol === 'ADMIN',
    },
    // DISQUERO
    {
      label: 'Mi Sucursal',
      to: '/sucursal',
      show: user?.rol === 'DISQUERO',
    },
    { label: 'Inventario', to: '/sucursal', show: user?.rol === 'DISQUERO' },
    // VENDEDOR
    { label: 'Ventas', to: '/ventas', show: user?.rol === 'VENDEDOR' },
    // CLIENTE
    { label: 'Carrito', to: '/carrito', show: user?.rol === 'CLIENTE' },
    {
      label: 'Mis Compras',
      to: '/mis-compras',
      show: user?.rol === 'CLIENTE',
    },
  ];

  const visibleLinks = links.filter((l) => l.show);

  return (
    <nav className="bg-gray-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight hover:text-blue-400 transition"
            onClick={closeMenu}
          >
            <svg
              className="w-8 h-8 text-blue-500"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z" />
            </svg>
            <span>DiscoDJ</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {visibleLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-700 transition"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop auth buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-400">
                  {user?.nombre} {user?.apellido}
                </span>
                <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full uppercase">
                  {user?.rol}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                >
                  Cerrar Sesión
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-gray-700 transition"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>

          {/* Hamburger button (mobile) */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition"
            aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden border-t border-gray-700">
          <div className="px-4 py-3 space-y-1">
            {isAuthenticated && (
              <div className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 border-b border-gray-700 mb-2">
                <span className="font-medium text-white">
                  {user?.nombre} {user?.apellido}
                </span>
                <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full uppercase">
                  {user?.rol}
                </span>
              </div>
            )}
            {visibleLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={closeMenu}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-700 transition"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="px-4 py-3 border-t border-gray-700">
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="w-full bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
              >
                Cerrar Sesión
              </button>
            ) : (
              <div className="space-y-2">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="block w-full text-center text-sm font-medium text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-gray-700 transition"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
