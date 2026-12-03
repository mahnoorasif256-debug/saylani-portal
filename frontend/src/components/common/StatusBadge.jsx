import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  UserCheck,
  Search,
} from 'lucide-react';

export const StatusBadge = ({ status }) => {
  const normalized = String(status || '').toLowerCase();

  if (normalized === 'resolved' || normalized === 'found' || normalized === 'confirmed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#66b032]/12 text-[#3f751a] border border-[#66b032]/25 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5 text-[#66b032]" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (normalized === 'in progress') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#0057a8]/10 text-[#0057a8] border border-[#0057a8]/20 whitespace-nowrap shrink-0">
        <Loader2 className="w-3.5 h-3.5 text-[#0057a8]" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (normalized === 'submitted') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap shrink-0">
        <AlertCircle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (normalized === 'registered') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#0057a8]/10 text-[#0057a8] border border-[#0057a8]/20 whitespace-nowrap shrink-0">
        <UserCheck className="w-3.5 h-3.5 text-[#0057a8]" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (normalized === 'lost') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-rose-50 text-rose-800 border border-rose-200 whitespace-nowrap shrink-0">
        <Search className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap shrink-0">
      <Clock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};
