import { useMemo, useState } from 'react';
import {
  Search,
  SearchCheck,
  MessageSquareWarning,
  Users,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { findPotentialMatches, formatRelativeDate } from '../utils/matching.js';
import { StatusBadge } from '../components/common/StatusBadge.jsx';
import { NotificationsPanel } from '../components/notifications/NotificationsPanel.jsx';

export const DashboardPage = ({
  user,
  lostFoundItems,
  complaints,
  volunteers,
  notifications,
  isLoading,
  onNavigate,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const potentialMatchesCount = useMemo(() => {
    let pairs = 0;
    const seen = new Set();
    lostFoundItems.forEach((item) => {
      const matches = findPotentialMatches(item, lostFoundItems);
      matches.forEach((m) => {
        const key = [item.id, m.matchedItem.id].sort().join(':');
        if (!seen.has(key)) {
          seen.add(key);
          pairs += 1;
        }
      });
    });
    return pairs;
  }, [lostFoundItems]);

  const isStudent = user.role === 'Student';

  const visibleComplaints = useMemo(
    () =>
      isStudent
        ? complaints.filter((c) => c.submittedById === user.id)
        : complaints,
    [complaints, isStudent, user.id]
  );

  const visibleVolunteers = useMemo(
    () =>
      isStudent
        ? volunteers.filter((v) => v.userId === user.id || v.email === user.email)
        : volunteers,
    [volunteers, isStudent, user.id, user.email]
  );

  const activeComplaintsCount = visibleComplaints.filter((c) => c.status !== 'Resolved').length;
  const pendingLostFoundCount = lostFoundItems.filter((i) => i.status === 'Pending').length;

  const unifiedRows = useMemo(() => {
    const lfRows = lostFoundItems.map((item) => ({
      id: item.id,
      module: 'Lost & Found',
      title: `${item.type}: ${item.title}`,
      subtitle: `${item.category} · ${item.location}`,
      owner: item.postedBy,
      status: item.status,
      createdAt: item.createdAt,
      targetModule: 'lost-found',
    }));

    const cmpRows = visibleComplaints.map((cmp) => ({
      id: cmp.id,
      module: 'Complaints',
      title: cmp.title,
      subtitle: `${cmp.category} · ${cmp.location}`,
      owner: cmp.submittedBy,
      status: cmp.status,
      createdAt: cmp.createdAt,
      targetModule: 'complaints',
    }));

    const volRows = visibleVolunteers.map((vol) => ({
      id: vol.id,
      module: 'Volunteers',
      title: vol.event,
      subtitle: vol.availability,
      owner: vol.fullName,
      status: vol.status,
      createdAt: vol.createdAt,
      targetModule: 'volunteers',
    }));

    return [...lfRows, ...cmpRows, ...volRows].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [lostFoundItems, visibleComplaints, visibleVolunteers]);

  const availableStatuses = useMemo(() => {
    const set = new Set(unifiedRows.map((r) => r.status));
    return ['All', ...Array.from(set)];
  }, [unifiedRows]);

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return unifiedRows.filter((row) => {
      if (moduleFilter !== 'All' && row.module !== moduleFilter) return false;
      if (statusFilter !== 'All' && row.status !== statusFilter) return false;
      if (!query) return true;
      return (
        String(row.id).toLowerCase().includes(query) ||
        row.title.toLowerCase().includes(query) ||
        row.subtitle.toLowerCase().includes(query) ||
        row.owner.toLowerCase().includes(query) ||
        row.module.toLowerCase().includes(query)
      );
    });
  }, [unifiedRows, moduleFilter, statusFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0057a8]">
            {user.campus} · {user.role} Workspace
          </p>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
            Welcome back, {user.name}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Monitor campus Lost &amp; Found reports, active maintenance complaints, and volunteer schedules in one place.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('lost-found')}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#66b032] hover:bg-[#549626] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Report Item</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('complaints')}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0057a8] hover:bg-[#004486] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Submit Complaint</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('lost-found')}
          className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-[#0057a8]/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Lost &amp; Found Posts</span>
            <SearchCheck className="w-4 h-4 text-[#0057a8]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {lostFoundItems.length}
          </p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            {pendingLostFoundCount} pending verification
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('lost-found')}
          className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-[#66b032]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Keyword Matches</span>
            <Sparkles className="w-4 h-4 text-[#66b032]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {potentialMatchesCount}
          </p>
          <p className="mt-1 text-xs text-[#3f751a] font-medium">
            Active Lost &amp; Found pairs
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('complaints')}
          className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-[#0057a8]/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              {isStudent ? 'My Complaints' : 'Campus Complaints'}
            </span>
            <MessageSquareWarning className="w-4 h-4 text-[#0057a8]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {visibleComplaints.length}
          </p>
          <p className="mt-1 text-xs text-slate-600 tabular-nums">
            {activeComplaintsCount} awaiting resolution
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('volunteers')}
          className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-[#66b032]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              {isStudent ? 'My Volunteer Signups' : 'Registered Volunteers'}
            </span>
            <Users className="w-4 h-4 text-[#66b032]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {visibleVolunteers.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Across {new Set(visibleVolunteers.map((v) => v.event)).size} campus events
          </p>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-8 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Unified Campus Activity
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Showing {filteredRows.length} of {unifiedRows.length} entries across all modules
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title, ID, person, or location..."
                  aria-label="Search unified dashboard entries"
                  className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              >
                {availableStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All Statuses' : status}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'Lost & Found', 'Complaints', 'Volunteers'].map((mod) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setModuleFilter(mod)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    moduleFilter === mod
                      ? 'bg-[#0057a8] text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mod}
                </button>
              ))}
            </div>
          </div>

          {isLoading && unifiedRows.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-700">Loading campus records...</p>
              <p className="mt-1 text-xs text-slate-500">
                Fetching live data from MongoDB.
              </p>
            </div>
          ) : unifiedRows.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-700">No campus records yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Your database is connected and empty. Post a Lost &amp; Found item, submit a complaint, or register a volunteer to get started.
              </p>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-700">No matching records found</p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing your search query or switching the module filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setModuleFilter('All');
                  setStatusFilter('All');
                }}
                className="mt-4 px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">Module</th>
                      <th className="py-3 px-4">Entry Details</th>
                      <th className="py-3 px-4">Submitted By</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredRows.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => onNavigate(row.targetModule)}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {row.id}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-[#0057a8] whitespace-nowrap">
                          {row.module}
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="font-medium text-slate-900 truncate">{row.title}</p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">{row.subtitle}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                          <p className="font-medium text-slate-700">{row.owner}</p>
                          <p className="text-slate-400 font-mono tabular-nums mt-0.5">
                            {formatRelativeDate(row.createdAt)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusBadge status={row.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden divide-y divide-slate-200">
                {filteredRows.map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => onNavigate(row.targetModule)}
                    className="w-full text-left p-4 hover:bg-slate-50 transition-colors cursor-pointer block"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#0057a8]">
                        {row.module} · <span className="font-mono text-slate-500">{row.id}</span>
                      </span>
                      <StatusBadge status={row.status} />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900">{row.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{row.subtitle}</p>
                    <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                      <span>{row.owner}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatRelativeDate(row.createdAt)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>

        <div className="xl:col-span-4">
          <NotificationsPanel
            notifications={notifications}
            onMarkRead={onMarkNotificationRead}
            onMarkAllRead={onMarkAllNotificationsRead}
            onNavigate={onNavigate}
            compact
          />
        </div>
      </div>
    </div>
  );
};