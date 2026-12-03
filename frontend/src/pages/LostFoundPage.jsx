import { useMemo, useRef, useState } from 'react';
import {
  ImagePlus,
  X,
  Sparkles,
  Search,
  MapPin,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { LOST_FOUND_CATEGORIES } from '../constants/portalOptions.js';
import { findPotentialMatches, formatRelativeDate } from '../utils/matching.js';
import { StatusBadge } from '../components/common/StatusBadge.jsx';

export const LostFoundPage = ({
  items,
  currentUser,
  isLoading,
  onAddItem,
  onToggleStatus,
  onDeleteItem,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Lost');
  const [category, setCategory] = useState(LOST_FOUND_CATEGORIES[0]);
  const [keywordsInput, setKeywordsInput] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState(undefined);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [scopeFilter, setScopeFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const fileInputRef = useRef(null);

  const handleToggleStatus = async (id, nextStatus) => {
    setActionError('');
    try {
      await onToggleStatus(id, nextStatus);
    } catch (err) {
      setActionError(err.message || 'Could not update item status.');
    }
  };

  const handleDeleteItem = async (id) => {
    setActionError('');
    try {
      await onDeleteItem(id);
    } catch (err) {
      setActionError(err.message || 'Could not delete item.');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setFormError('Image size must be under 3 MB.');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
        setFormError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setFormError('Please provide an item title (at least 3 characters).');
      return;
    }
    if (!location.trim()) {
      setFormError('Please specify the campus room or area.');
      return;
    }
    if (description.trim().length < 8) {
      setFormError('Please add a brief description so others can identify the item.');
      return;
    }

    const parsedKeywords = keywordsInput
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    setSubmitting(true);
    setFormError('');
    try {
      await onAddItem({
        title: title.trim(),
        type,
        category,
        keywords: parsedKeywords,
        description: description.trim(),
        location: location.trim(),
        imagePreview,
        imageFile,
      });

      setTitle('');
      setKeywordsInput('');
      setLocation('');
      setDescription('');
      setImagePreview(undefined);
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSuccessMsg(`${type} item posted successfully.`);
      setTimeout(() => setSuccessMsg(''), 3500);
    } catch (err) {
      setFormError(err.message || 'Could not publish report.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (scopeFilter === 'mine' && item.postedById !== currentUser?.id) return false;
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        (item.keywords || []).some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [items, scopeFilter, currentUser?.id, typeFilter, statusFilter, searchQuery]);

  const canToggleItemStatus = (item) =>
    currentUser?.role === 'Admin' ||
    currentUser?.role === 'Staff' ||
    item.postedById === currentUser?.id;

  const canDeleteItem = (item) =>
    currentUser?.role === 'Admin' || item.postedById === currentUser?.id;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 xl:col-span-4 bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">Post Lost or Found Item</h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-600">
          Add keywords so the portal automatically checks for matching campus posts.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1.5">Report Type</span>
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-lg border border-slate-200">
              {['Lost', 'Found'].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setType(option)}
                  className={`py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                    type === option
                      ? option === 'Lost'
                        ? 'bg-white text-[#0057a8] shadow-sm'
                        : 'bg-white text-[#3f751a] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option} Item
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="lf-title" className="block text-sm font-medium text-slate-700 mb-1.5">
              Item Title
            </label>
            <input
              id="lf-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Dell USB-C Laptop Charger"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="lf-category" className="block text-sm font-medium text-slate-700 mb-1.5">
                Category
              </label>
              <select
                id="lf-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              >
                {LOST_FOUND_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="lf-location" className="block text-sm font-medium text-slate-700 mb-1.5">
                Location
              </label>
              <input
                id="lf-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Lab 3, 2nd Floor"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lf-keywords" className="block text-sm font-medium text-slate-700 mb-1.5">
              Keywords (comma-separated)
            </label>
            <input
              id="lf-keywords"
              type="text"
              value={keywordsInput}
              onChange={(e) => setKeywordsInput(e.target.value)}
              placeholder="e.g. dell, charger, usb-c, silver"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <div>
            <label htmlFor="lf-desc" className="block text-sm font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              id="lf-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe distinguishing marks, color, or where it can be claimed..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1.5">
              Item Photo (Optional)
            </span>
            {imagePreview ? (
              <div className="relative rounded-lg border border-slate-200 overflow-hidden bg-slate-50">
                <img
                  src={imagePreview}
                  alt="Uploaded item preview"
                  className="w-full h-40 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(undefined);
                    setImageFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  aria-label="Remove uploaded image"
                  className="absolute top-2 right-2 p-1.5 rounded-md bg-white/90 text-slate-700 hover:text-slate-900 border border-slate-200 shadow-sm cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/60 hover:bg-slate-50 text-center cursor-pointer transition-colors">
                <ImagePlus className="w-5 h-5 text-[#0057a8]" aria-hidden="true" />
                <span className="text-xs font-medium text-slate-700">
                  Click to upload image preview
                </span>
                <span className="text-[11px] text-slate-500">PNG or JPG up to 3 MB</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </label>
            )}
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
            {submitting ? 'Publishing...' : `Publish ${type} Report`}
          </button>
        </form>
      </section>

      <section className="lg:col-span-7 xl:col-span-8 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search items, keywords, or locations..."
                aria-label="Search lost and found items"
                className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center p-1 bg-slate-100 rounded-lg">
                {[
                  { id: 'all', label: 'All Posts' },
                  { id: 'mine', label: 'My Posts' },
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

              <div className="flex items-center p-1 bg-slate-100 rounded-lg">
                {['All', 'Lost', 'Found'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      typeFilter === t
                        ? 'bg-white text-[#0057a8] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by item status"
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Found">Found / Returned</option>
              </select>
            </div>
          </div>
        </div>

        {actionError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{actionError}</span>
          </div>
        )}

        {isLoading && items.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
            <p className="text-sm font-semibold text-slate-800">Loading Lost &amp; Found reports...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
            <p className="text-sm font-semibold text-slate-800">No Lost &amp; Found reports yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Use the form on the left to publish the first Lost or Found report.
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
            <p className="text-sm font-semibold text-slate-800">No items match your filters</p>
            <p className="mt-1 text-xs text-slate-500">
              Use the form to report a lost or found item, or reset the search filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => {
              const matches = findPotentialMatches(item, items);
              const hasMatch = matches.length > 0;
              const nextStatus = item.status === 'Pending' ? 'Found' : 'Pending';
              const allowStatusToggle = canToggleItemStatus(item);
              const allowDelete = canDeleteItem(item);

              return (
                <article
                  key={item.id}
                  className={`bg-white rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                    hasMatch ? 'border-[#66b032]' : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span
                            className={`font-semibold ${
                              item.type === 'Lost' ? 'text-[#0057a8]' : 'text-[#3f751a]'
                            }`}
                          >
                            {item.type}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{item.id}</span>
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                          {item.title}
                        </h3>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>

                    {item.imageUrl && (
                      <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-40 object-cover"
                        />
                      </div>
                    )}

                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-[#0057a8]" aria-hidden="true" />
                        {item.location}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>By {item.postedBy}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatRelativeDate(item.createdAt)}
                      </span>
                    </div>

                    {item.keywords?.length > 0 && (
                      <p className="mt-2.5 text-xs text-slate-500">
                        Keywords: <span className="text-slate-700">{item.keywords.join(', ')}</span>
                      </p>
                    )}

                    {hasMatch && (
                      <div className="mt-3.5 p-3 rounded-lg bg-[#66b032]/10 border border-[#66b032]/30">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3f751a]">
                          <Sparkles className="w-3.5 h-3.5 text-[#66b032] shrink-0" aria-hidden="true" />
                          <span>Potential Match Found</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-700">
                          Matches{' '}
                          <span className="font-semibold">
                            {matches[0].matchedItem.type}: {matches[0].matchedItem.title}
                          </span>{' '}
                          ({matches[0].matchedItem.location})
                        </p>
                        <p className="mt-1 text-[11px] text-slate-600">
                          Matched keywords: {matches[0].sharedKeywords.join(', ')}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      {item.status === 'Pending' ? 'Awaiting claim' : 'Marked as resolved'}
                    </span>
                    <div className="flex items-center gap-2">
                      {allowStatusToggle && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item.id, nextStatus)}
                          className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            item.status === 'Pending'
                              ? 'bg-[#66b032]/12 text-[#3f751a] hover:bg-[#66b032]/20'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {item.status === 'Pending' ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Mark as Found</span>
                            </>
                          ) : (
                            <>
                              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Reopen Pending</span>
                            </>
                          )}
                        </button>
                      )}

                      {allowDelete && (
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};