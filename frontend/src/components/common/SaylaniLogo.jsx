import saylaniLogoSvg from '../../assets/saylani-logo.svg';

export const SaylaniLogo = ({ variant = 'compact', customLogoSrc }) => {
  const logoSrc = customLogoSrc || saylaniLogoSvg;

  if (variant === 'auth') {
    return (
      <div className="flex flex-col items-center text-center gap-3">
        <div
          className="flex items-center justify-center w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden"
          title="Saylani Mass IT Hub Logo"
        >
          <img
            src={logoSrc}
            alt="Saylani Mass IT Hub Logo"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain p-2"
          />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Saylani Mass IT Hub
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Campus Operations, Lost &amp; Found, and Volunteer Portal
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <div
        className="flex items-center justify-center w-9 h-9 rounded-lg bg-white border border-slate-200 shrink-0 overflow-hidden"
        title="Saylani Mass IT Hub Logo"
      >
        <img
          src={logoSrc}
          alt="Saylani Mass IT Hub"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain p-1"
        />
      </div>
      <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
        Saylani Mass IT Hub
      </span>
    </div>
  );
};
