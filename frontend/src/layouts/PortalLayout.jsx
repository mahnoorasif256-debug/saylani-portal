import { Sidebar } from '../components/common/Sidebar.jsx';
import { Navbar } from '../components/common/Navbar.jsx';

export const PortalLayout = ({
  user,
  activeModule,
  unreadCount,
  mobileMenuOpen,
  onSelectModule,
  onOpenMobileMenu,
  onCloseMobileMenu,
  onLogout,
  children,
}) => {
  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 overflow-x-hidden">
      <Sidebar
        user={user}
        activeModule={activeModule}
        unreadCount={unreadCount}
        mobileOpen={mobileMenuOpen}
        onSelectModule={onSelectModule}
        onCloseMobile={onCloseMobileMenu}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar
          user={user}
          activeModule={activeModule}
          unreadCount={unreadCount}
          onNavigate={onSelectModule}
          onToggleMobileMenu={onOpenMobileMenu}
          onLogout={onLogout}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
};
