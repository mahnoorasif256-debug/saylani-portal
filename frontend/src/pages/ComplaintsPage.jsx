import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Search, Trash2 } from 'lucide-react';
import { formatRelativeDate } from '../utils/matching.js';
import { StatusBadge } from '../components/common/StatusBadge.jsx';

const CATEGORIES = [
  'Internet',
  'Electricity',
  'Water',
  'Maintenance',
  'Other',
];

const STATUS_OPTIONS = ['Submitted', 'In Progress', 'Resolved'];

export const ComplaintsPage = ({
  complaints,
  currentUser,
  isLoading,
  onAddComplaint,
  onUpdateStatus,
  onDeleteComplaint,
}) => {
  const [category, setCategory] = useState('Internet');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isAdmin = currentUser?.role === 'Admin';
  const isStaff = currentUser?.role === 'Staff';
  const isStaffOrAdmin = isAdmin || isStaff;
  const isStudent = !isStaffOrAdmin;

  const [scopeFilter, setScopeFilter] = useState(isStudent ? 'mine' : 'all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const handleStatusChange = async (id, status) => {
    setActionError('');
    try {
      await onUpdateStatus(id, status);
    } catch (err) {
      setActionError(err.message || 'Could not update complaint status.');
    }
  };

  const handleDeleteComplaint = async (id) => {
    setActionError('');
    try {
      await onDeleteComplaint(id);
    } catch (err) {
      setActionError(err.message || 'Could not delete complaint.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (title.trim().length < 4) {
      setFormError('Please enter a concise complaint title (at least 4 characters).');
      return;
    }
    if (!location.trim()) {
      setFormError('Please specify the campus lab, room, or area.');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Please describe the issue in detail (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await onAddComplaint({
        title: title.trim(),
        category,
        location: location.trim(),
        description: description.trim(),
      });

      setTitle('');
      setLocation('');
      setDescription('');
      setSuccessMsg('Complaint submitted and queued for review.');
      setTimeout(() => setSuccessMsg(''), 3500);
    } catch (err) {
      setFormError(err.message || 'Could not submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const scopedComplaints = useMemo(() => {
    if (isStudent) {
      return complaints.filter((c) => c.submittedById === currentUser?.id);
    }
    return complaints;
  }, [complaints, isStudent, currentUser?.id]);

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedComplaints.filter((c) => {
      if (scopeFilter === 'mine' && c.submittedById !== currentUser?.id) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(c.id).toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
      );
    });
  }, [scopedComplaints, scopeFilter, currentUser?.id, categoryFilter, statusFilter, searchQuery]);

  const canUpdateStatus = () => isStaffOrAdmin;

  const canDeleteComplaint = (cmp) =>
    isAdmin || (cmp.submittedById === currentUser?.id && cmp.status === 'Submitted');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 xl:col-span-4 bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">Submit a Complaint</h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-600">
          Report campus facility, network, or equipment issues directly to Campus Operations.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="cmp-category" className="block text-sm font-medium text-slate-700 mb-1.5">
              Issue Category
            </label>
            <select
              id="cmp-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cmp-title" className="block text-sm font-medium text-slate-700 mb-1.5">
              Complaint Title
            </label>
            <input
              id="cmp-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Wi-Fi disconnected in Lab 2"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <div>
            <label htmlFor="cmp-location" className="block text-sm font-medium text-slate-700 mb-1.5">
              Room / Lab / Area
            </label>
            <input
              id="cmp-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Computer Lab 2, 1st Floor"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <div>
            <label htmlFor="cmp-desc" className="block text-sm font-medium text-slate-700 mb-1.5">
              Issue Description
            </label>
            <textarea
              id="cmp-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include exact station number, time observed, or impact..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          {formError && (
            <p className="text-xs text-rose-600 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </p>
          )}

          {successMsg && (
            <p className="text-xs text-[#3f751a] font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#66b032] shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0057a8] hover:bg-[#004486] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </section>

      <section className="lg:col-span-7 xl:col-span-8 bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                {isStudent
                  ? `My Complaints (${filteredComplaints.length})`
                  : `Submitted Complaints (${filteredComplaints.length})`}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isStudent
                  ? 'Track your submitted issues from Submitted to In Progress and Resolved.'
                  : 'Track complaint progress from Submitted to In Progress and Resolved.'}
              </p>
            </div>

            {isStaffOrAdmin && (
              <div className="flex items-center p-1 bg-slate-100 rounded-lg">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'mine', label: 'My Complaints' },
                ].map((scope) => (
                  <button
                    key={scope.id}
                    type="button"
                    onClick={() => setScopeFilter(scope.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      scopeFilter === scope.id
                        ? 'bg-white text-[#0057a8] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {scope.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search complaints by ID, title, or location..."
                aria-label="Search complaints"
                className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter complaints by category"
              className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter complaints by status"
              className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {actionError && (
          <div className="mx-5 mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{actionError}</span>
          </div>
        )}

        {isLoading && scopedComplaints.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">Loading campus complaints...</p>
          </div>
        ) : scopedComplaints.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No complaints submitted yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Submit a new maintenance or IT complaint using the form on the left.
            </p>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No complaints found</p>
            <p className="mt-1 text-xs text-slate-500">
              Adjust your search or category filter, or submit a new complaint on the left.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Issue &amp; Location</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredComplaints.map((cmp) => (
                    <tr key={cmp.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap align-top">
                        {cmp.id}
                      </td>
                      <td className="py-3.5 px-4 max-w-sm align-top">
                        <p className="font-semibold text-slate-900">{cmp.title}</p>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {cmp.description}
                        </p>
                        <p className="text-xs text-slate-500 mt-1.5">
                          {cmp.location} · By {cmp.submittedBy} ·{' '}
                          <span className="font-mono tabular-nums">
                            {formatRelativeDate(cmp.createdAt)}
                          </span>
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-slate-700 whitespace-nowrap align-top">
                        {cmp.category}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap align-top">
                        <StatusBadge status={cmp.status} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap align-top">
                        <div className="flex items-center gap-2">
                          {canUpdateStatus() && (
                            <select
                              value={cmp.status}
                              onChange={(e) => handleStatusChange(cmp.id, e.target.value)}
                              aria-label={`Change status for ${cmp.id}`}
                              className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8] cursor-pointer"
                            >
                              {STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          )}
                          {canDeleteComplaint(cmp) && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComplaint(cmp.id)}
                              aria-label={`Delete complaint ${cmp.id}`}
                              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-slate-200">
              {filteredComplaints.map((cmp) => (
                <div key={cmp.id} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#0057a8]">
                      {cmp.category} · <span className="font-mono text-slate-500">{cmp.id}</span>
                    </span>
                    <StatusBadge status={cmp.status} />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{cmp.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{cmp.description}</p>
                  <p className="text-xs text-slate-500">
                    {cmp.location} · By {cmp.submittedBy}
                  </p>
                  <div className="pt-2 flex items-center justify-between gap-3">
                    {canUpdateStatus() ? (
                      <select
                        value={cmp.status}
                        onChange={(e) => handleStatusChange(cmp.id, e.target.value)}
                        aria-label={`Change status for ${cmp.id}`}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 bg-white"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-xs text-slate-500">Managed by Staff</span>
                    )}
                    {canDeleteComplaint(cmp) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComplaint(cmp.id)}
                        aria-label={`Delete complaint ${cmp.id}`}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
};