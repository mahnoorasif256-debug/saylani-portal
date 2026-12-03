import { Bell, LogOut, Menu } from 'lucide-react';
import { SaylaniLogo } from './SaylaniLogo.jsx';

const MODULE_TITLES = {
  dashboard: 'Dashboard Overview',
  'lost-found': 'Lost & Found',
  complaints: 'Campus Complaints',
  volunteers: 'Volunteer Registration',
  chat: 'Campus Live Chat',
  notifications: 'Notifications & Alerts',
};

export const Navbar = ({
  user,
  activeModule,
  unreadCount,
  onNavigate,
  onToggleMobileMenu,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="lg:hidden min-w-0">
          <SaylaniLogo variant="compact" />
        </div>

        <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-500 whitespace-nowrap">Saylani Mass IT Hub</span>
          <span className="text-slate-300" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-slate-900 truncate">
            {MODULE_TITLES[activeModule]}
          </h1>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap shrink-0">
        <span className="font-medium text-slate-700">{user.name}</span>
        <span aria-hidden="true">·</span>
        <span>{user.role}</span>
        <span aria-hidden="true">·</span>
        <span>{user.campus}</span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('notifications')}
          aria-label={`Notifications (${unreadCount} unread)`}
          className={`relative inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer shrink-0 ${
            activeModule === 'notifications'
              ? 'border-[#0057a8] bg-[#0057a8]/10 text-[#0057a8]'
              : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#66b032] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 sm:px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    </header>
  );
};
