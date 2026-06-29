import { Navbar } from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="bg-gray-900 text-gray-400 text-center py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} DiscoDJ — Sistema de Gestión de
            Disquerías
          </p>
          <p className="text-xs mt-1 text-gray-500">
            Todos los derechos reservados
          </p>
        </div>
      </footer>
    </div>
  );
}
