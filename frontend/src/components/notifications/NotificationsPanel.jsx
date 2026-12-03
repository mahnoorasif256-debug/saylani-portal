import { useState } from 'react';
import {
  Bell,
  Sparkles,
  MessageSquareWarning,
  SearchCheck,
  Users,
  CheckCheck,
  ArrowUpRight,
} from 'lucide-react';
import { formatRelativeDate } from '../../utils/matching.js';

export const NotificationsPanel = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
  compact = false,
}) => {
  const [filter, setFilter] = useState('all');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const visibleNotifications = (compact ? notifications.slice(0, 5) : notifications).filter(
    (item) => {
      if (filter === 'unread') return !item.read;
      if (filter === 'match') return item.kind === 'match';
      return true;
    }
  );

  const getIcon = (kind) => {
    switch (kind) {
      case 'match':
        return <Sparkles className="w-4 h-4 text-[#66b032]" aria-hidden="true" />;
      case 'complaint':
        return <MessageSquareWarning className="w-4 h-4 text-[#0057a8]" aria-hidden="true" />;
      case 'lost-found':
        return <SearchCheck className="w-4 h-4 text-[#0057a8]" aria-hidden="true" />;
      case 'volunteer':
        return <Users className="w-4 h-4 text-[#66b032]" aria-hidden="true" />;
      default:
        return <Bell className="w-4 h-4 text-[#0057a8]" aria-hidden="true" />;
    }
  };

  return (
    <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Bell className="w-4 h-4 text-[#0057a8]" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            {compact ? 'Recent Alerts & Updates' : 'Campus Notifications Feed'}
          </h2>
          {unreadCount > 0 && (
            <span className="text-xs font-medium text-[#0057a8] tabular-nums">
              {unreadCount} unread
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#0057a8] hover:bg-[#0057a8]/8 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mark all read</span>
            </button>
          )}
          {compact && (
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {!compact && (
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-[#0057a8] text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
            }`}
          >
            All Updates ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              filter === 'unread'
                ? 'bg-[#0057a8] text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
            }`}
          >
            Unread ({unreadCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('match')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              filter === 'match'
                ? 'bg-[#66b032] text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
            }`}
          >
            Lost &amp; Found Matches
          </button>
        </div>
      )}

      {visibleNotifications.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-sm font-medium text-slate-700">No notifications in this view</p>
          <p className="mt-1 text-xs text-slate-500">
            Status changes and Lost &amp; Found keyword matches will appear here automatically.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200">
          {visibleNotifications.map((item) => (
            <li
              key={item.id}
              className={`p-4 sm:px-5 transition-colors ${
                item.read ? 'bg-white' : 'bg-[#0057a8]/[0.03]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                      item.kind === 'match' || item.kind === 'volunteer'
                        ? 'bg-[#66b032]/10 border-[#66b032]/25'
                        : 'bg-[#0057a8]/10 border-[#0057a8]/20'
                    }`}
                  >
                    {getIcon(item.kind)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      {!item.read && (
                        <span className="text-[11px] font-semibold text-[#66b032]">New</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.message}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">
                        {formatRelativeDate(item.timestamp)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => {
                          onMarkRead(item.id);
                          onNavigate(item.targetModule);
                        }}
                        className="font-medium text-[#0057a8] hover:underline cursor-pointer"
                      >
                        Open module
                      </button>
                      {!item.read && (
                        <>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => onMarkRead(item.id)}
                            className="text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            Mark read
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
