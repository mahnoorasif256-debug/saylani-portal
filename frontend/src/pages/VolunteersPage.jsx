import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Search, UserCheck, Trash2 } from 'lucide-react';
import { AVAILABILITY_SLOTS, VOLUNTEER_EVENTS } from '../constants/portalOptions.js';
import { formatRelativeDate } from '../utils/matching.js';
import { StatusBadge } from '../components/common/StatusBadge.jsx';

export const VolunteersPage = ({
  volunteers,
  currentUser,
  isLoading,
  onRegisterVolunteer,
  onToggleVolunteerStatus,
  onDeleteVolunteer,
}) => {
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [event, setEvent] = useState(VOLUNTEER_EVENTS[0]);
  const [availability, setAvailability] = useState(AVAILABILITY_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isAdmin = currentUser?.role === 'Admin';
  const isStaff = currentUser?.role === 'Staff';
  const isStaffOrAdmin = isAdmin || isStaff;
  const isStudent = !isStaffOrAdmin;

  const [scopeFilter, setScopeFilter] = useState(isStudent ? 'mine' : 'all');
  const [eventFilter, setEventFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const handleToggleVolunteerStatus = async (id, nextStatus) => {
    setActionError('');
    try {
      await onToggleVolunteerStatus(id, nextStatus);
    } catch (err) {
      setActionError(err.message || 'Could not update volunteer status.');
    }
  };

  const handleDeleteVolunteer = async (id) => {
    setActionError('');
    try {
      await onDeleteVolunteer(id);
    } catch (err) {
      setActionError(err.message || 'Could not remove volunteer signup.');
    }
  };

  const isAlreadyRegisteredForEvent = useMemo(
    () =>
      volunteers.some(
        (v) =>
          v.event === event &&
          (v.userId === currentUser?.id || v.email === currentUser?.email)
      ),
    [volunteers, event, currentUser?.id, currentUser?.email]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (isAlreadyRegisteredForEvent) {
      setFormError('You are already registered for this event');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await onRegisterVolunteer({
        fullName: fullName.trim(),
        email: currentUser?.email || '',
        event,
        availability,
        notes: notes.trim() || 'Available to assist event coordinators as assigned.',
      });

      setNotes('');
      setSuccessMsg(`Registered for ${event}.`);
      setTimeout(() => setSuccessMsg(''), 3500);
    } catch (err) {
      setFormError(err.message || 'Could not complete registration.');
    } finally {
      setSubmitting(false);
    }
  };

  const scopedVolunteers = useMemo(() => {
    if (isStudent) {
      return volunteers.filter(
        (v) => v.userId === currentUser?.id || v.email === currentUser?.email
      );
    }
    return volunteers;
  }, [volunteers, isStudent, currentUser?.id, currentUser?.email]);

  const filteredVolunteers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedVolunteers.filter((v) => {
      if (scopeFilter === 'mine' && v.userId !== currentUser?.id && v.email !== currentUser?.email) {
        return false;
      }
      if (eventFilter !== 'All' && v.event !== eventFilter) return false;
      if (!q) return true;
      return (
        v.fullName.toLowerCase().includes(q) ||
        v.event.toLowerCase().includes(q) ||
        v.availability.toLowerCase().includes(q) ||
        (v.notes || '').toLowerCase().includes(q)
      );
    });
  }, [scopedVolunteers, scopeFilter, currentUser?.id, currentUser?.email, eventFilter, searchQuery]);

  const canConfirm = isStaffOrAdmin;
  const canWithdraw = (vol) =>
    isAdmin || vol.userId === currentUser?.id || vol.email === currentUser?.email;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 xl:col-span-4 bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Volunteer Registration
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-600">
          Sign up to support Saylani campus drives, hackathons, and student orientation days.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="vol-name" className="block text-sm font-medium text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              id="vol-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ayesha Siddiqui"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <div>
            <label htmlFor="vol-event" className="block text-sm font-medium text-slate-700 mb-1.5">
              Campus Event
            </label>
            <select
              id="vol-event"
              value={event}
              onChange={(e) => {
                setEvent(e.target.value);
                if (formError) setFormError('');
              }}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            >
              {VOLUNTEER_EVENTS.map((ev) => (
                <option key={ev} value={ev}>
                  {ev}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="vol-availability"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Availability / Time Slot
            </label>
            <select
              id="vol-availability"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            >
              {AVAILABILITY_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="vol-notes" className="block text-sm font-medium text-slate-700 mb-1.5">
              Skills &amp; Notes (Optional)
            </label>
            <textarea
              id="vol-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Registration desk, stage coordination, technical support..."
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
            className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#66b032] hover:bg-[#549626] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            {submitting ? 'Submitting...' : 'Register as Volunteer'}
          </button>
        </form>
      </section>

      <section className="lg:col-span-7 xl:col-span-8 bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                {isStudent
                  ? `My Volunteer Signups (${filteredVolunteers.length})`
                  : `Volunteer Directory & Roster (${filteredVolunteers.length})`}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isStudent
                  ? 'Your active campus event registrations and confirmation status.'
                  : 'Registered campus volunteers, event assignments, and shift availability.'}
              </p>
            </div>

            {isStaffOrAdmin && (
              <div className="flex items-center p-1 bg-slate-100 rounded-lg">
                {[
                  { id: 'all', label: 'All Volunteers' },
                  { id: 'mine', label: 'My Signups' },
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
                placeholder="Search volunteers by name, event, or skills..."
                aria-label="Search volunteer directory"
                className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              />
            </div>

            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              aria-label="Filter volunteers by event"
              className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            >
              <option value="All">All Campus Events</option>
              {VOLUNTEER_EVENTS.map((ev) => (
                <option key={ev} value={ev}>
                  {ev}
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

        {isLoading && scopedVolunteers.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">Loading volunteer roster...</p>
          </div>
        ) : scopedVolunteers.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              {isStudent ? 'You have not registered for any event yet' : 'No volunteer registrations yet'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {isStudent
                ? 'Use the form on the left to sign up for a campus event.'
                : 'Use the registration form on the left to become the first volunteer.'}
            </p>
          </div>
        ) : filteredVolunteers.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No volunteers match this filter</p>
            <p className="mt-1 text-xs text-slate-500">
              Select a different event or use the registration form to add a volunteer.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Volunteer</th>
                    <th className="py-3 px-4">Event &amp; Availability</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredVolunteers.map((vol) => {
                    const nextStatus =
                      vol.status === 'Registered' ? 'Confirmed' : 'Registered';

                    return (
                      <tr key={vol.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap align-top">
                          {vol.id}
                        </td>
                        <td className="py-3.5 px-4 align-top">
                          <p className="font-semibold text-slate-900">{vol.fullName}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{vol.email}</p>
                          <p className="text-xs text-slate-400 font-mono tabular-nums mt-1">
                            {formatRelativeDate(vol.createdAt)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 max-w-xs align-top">
                          <p className="font-medium text-[#0057a8] text-xs">{vol.event}</p>
                          <p className="text-xs font-medium text-slate-700 mt-0.5">
                            {vol.availability}
                          </p>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                            {vol.notes}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap align-top">
                          <StatusBadge status={vol.status} />
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap align-top">
                          <div className="flex items-center gap-2">
                            {canConfirm && (
                              <button
                                type="button"
                                onClick={() => handleToggleVolunteerStatus(vol.id, nextStatus)}
                                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                  vol.status === 'Registered'
                                    ? 'bg-[#66b032]/12 text-[#3f751a] hover:bg-[#66b032]/20'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                              >
                                <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {vol.status === 'Registered' ? 'Confirm Slot' : 'Set Registered'}
                                </span>
                              </button>
                            )}
                            {canWithdraw(vol) && (
                              <button
                                type="button"
                                onClick={() => handleDeleteVolunteer(vol.id)}
                                aria-label={`Remove volunteer ${vol.fullName}`}
                                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-slate-200">
              {filteredVolunteers.map((vol) => {
                const nextStatus =
                  vol.status === 'Registered' ? 'Confirmed' : 'Registered';

                return (
                  <div key={vol.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-500">{vol.id}</span>
                      <StatusBadge status={vol.status} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{vol.fullName}</h3>
                      <p className="text-xs text-[#0057a8] font-medium mt-0.5">{vol.event}</p>
                      <p className="text-xs text-slate-700 mt-0.5">{vol.availability}</p>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{vol.notes}</p>
                    <div className="pt-2 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400 font-mono tabular-nums">
                        {formatRelativeDate(vol.createdAt)}
                      </span>
                      <div className="flex items-center gap-2">
                        {canConfirm && (
                          <button
                            type="button"
                            onClick={() => handleToggleVolunteerStatus(vol.id, nextStatus)}
                            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              vol.status === 'Registered'
                                ? 'bg-[#66b032]/12 text-[#3f751a]'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {vol.status === 'Registered' ? 'Confirm Slot' : 'Set Registered'}
                            </span>
                          </button>
                        )}
                        {canWithdraw(vol) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteVolunteer(vol.id)}
                            aria-label={`Remove volunteer ${vol.fullName}`}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
};